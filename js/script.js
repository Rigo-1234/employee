document.addEventListener('DOMContentLoaded', function() {
    // Navigation
    const navLinks = document.querySelectorAll('nav a');
    const pages = document.querySelectorAll('.page');

    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const targetPage = this.getAttribute('data-page');
            
            // Update active states
            navLinks.forEach(link => link.classList.remove('active'));
            this.classList.add('active');
            
            // Show target page
            pages.forEach(page => {
                page.classList.remove('active');
                if (page.id.includes(targetPage)) {
                    page.classList.add('active');
                }
            });

            if (targetPage === 'list') {
                loadEmployees();
            }
        });
    });

    // Form submission
    const employeeForm = document.getElementById('employeeForm');
    employeeForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        // Validate form data
        const formData = new FormData(this);
        let isValid = true;
        let errorMessage = '';

        // Basic validation
        formData.forEach((value, key) => {
            if (!value) {
                isValid = false;
                errorMessage += `${key} is required.\n`;
            }
        });

        if (!isValid) {
            showMessage(errorMessage, 'error');
            return;
        }

        // Show loading message
        showMessage('Saving employee data...', 'info');
        
        fetch('php/save_employee.php', {
            method: 'POST',
            body: formData
        })
        .then(response => {
            if (!response.ok) {
                throw new Error('Network response was not ok');
            }
            return response.json();
        })
        .then(data => {
            if (data.success) {
                showMessage('Employee enrolled successfully!', 'success');
                employeeForm.reset();
                // Refresh employee list if we're showing it
                if (document.querySelector('#employee-list').classList.contains('active')) {
                    loadEmployees();
                }
            } else {
                showMessage('Error: ' + (data.message || 'Could not save employee data'), 'error');
            }
        })
        .catch(error => {
            console.error('Error:', error);
            showMessage('Error: Could not save employee data. Please check the console for details.', 'error');
        });
    });

    // Search functionality
    const searchInput = document.getElementById('searchEmployee');
    searchInput.addEventListener('input', function() {
        const searchTerm = this.value.toLowerCase();
        const rows = document.querySelectorAll('#employeeTable tr:not(:first-child)');
        
        rows.forEach(row => {
            const text = row.textContent.toLowerCase();
            row.style.display = text.includes(searchTerm) ? '' : 'none';
        });
    });

    // Load employees function
    function loadEmployees() {
        const tableDiv = document.getElementById('employeeTable');
        tableDiv.innerHTML = '<p>Loading employees...</p>';

        fetch('php/get_employees.php')
            .then(response => {
                if (!response.ok) {
                    throw new Error('Network response was not ok: ' + response.statusText);
                }
                return response.json();
            })
            .then(data => {
                if (data.success) {
                    if (data.data.length === 0) {
                        tableDiv.innerHTML = '<p>No employees found.</p>';
                        return;
                    }

                    let html = `
                        <table>
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Name</th>
                                    <th>Email</th>
                                    <th>Phone</th>
                                    <th>Department</th>
                                    <th>Position</th>
                                    <th>Join Date</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                    `;
                    
                    data.data.forEach(employee => {
                        html += `
                            <tr>
                                <td>${employee.id}</td>
                                <td>${employee.firstName} ${employee.lastName}</td>
                                <td>${employee.email}</td>
                                <td>${employee.phone}</td>
                                <td>${employee.department}</td>
                                <td>${employee.position}</td>
                                <td>${employee.joinDate}</td>
                                <td>
                                    <button onclick="editEmployee(${employee.id})" class="edit-btn">Edit</button>
                                    <button onclick="deleteEmployee(${employee.id})" class="delete-btn">Delete</button>
                                </td>
                            </tr>
                        `;
                    });
                    
                    html += '</tbody></table>';
                    tableDiv.innerHTML = html;
                } else {
                    // Show error message
                    console.error('Error loading employees:', data.message);
                    tableDiv.innerHTML = `<p class="error-message">Error loading employees: ${data.message}</p>`;
                    showMessage('Error loading employees: ' + data.message, 'error');
                }
            })
            .catch(error => {
                console.error('Error:', error);
                tableDiv.innerHTML = `<p class="error-message">Failed to load employees. Please try again.</p>`;
                showMessage('Error loading employees. Please check the console for details.', 'error');
            });
    }

    // Show message function
    function showMessage(message, type) {
        const messageDiv = document.createElement('div');
        messageDiv.className = type + '-message';
        messageDiv.textContent = message;
        
        const form = document.getElementById('employeeForm');
        form.parentNode.insertBefore(messageDiv, form);
        
        setTimeout(() => {
            messageDiv.remove();
        }, 3000);
    }
});

// Edit employee function
function editEmployee(id) {
    fetch(`php/get_employee.php?id=${id}`)
        .then(response => response.json())
        .then(employee => {
            document.getElementById('firstName').value = employee.firstName;
            document.getElementById('lastName').value = employee.lastName;
            document.getElementById('email').value = employee.email;
            document.getElementById('phone').value = employee.phone;
            document.getElementById('department').value = employee.department;
            document.getElementById('position').value = employee.position;
            document.getElementById('joinDate').value = employee.joinDate;
            
            // Switch to enrollment form
            document.querySelector('[data-page="enrollment"]').click();
        })
        .catch(error => {
            showMessage('Error: Could not load employee data.', 'error');
        });
}

// Delete employee function
function deleteEmployee(id) {
    if (confirm('Are you sure you want to delete this employee?')) {
        fetch(`php/delete_employee.php?id=${id}`, {
            method: 'DELETE'
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                loadEmployees();
                showMessage('Employee deleted successfully!', 'success');
            } else {
                showMessage('Error: ' + data.message, 'error');
            }
        })
        .catch(error => {
            showMessage('Error: Could not delete employee.', 'error');
        });
    }
}
