const API_URL = 'http://localhost:8080/user';

const form = document.getElementById('userForm');
const emailInput = document.getElementById('email');
const userIdInput = document.getElementById('userId');
const submitBtn = document.getElementById('submitBtn');
const cancelBtn = document.getElementById('cancelBtn');
const usersTableBody = document.querySelector('#usersTable tbody');
const messageDiv = document.getElementById('message');
const loadingDiv = document.getElementById('loading');

async function fetchUsers() {
    loadingDiv.classList.remove('hidden');
    try {
        const response = await fetch(`${API_URL}/get/all`);
        if (!response.ok) throw new Error('Failed to fetch users');
        const users = await response.json();
        renderUsers(users || []);
    } catch (error) {
        showMessage(error.message, 'error');
    } finally {
        loadingDiv.classList.add('hidden');
    }
}

function renderUsers(users) {
    usersTableBody.innerHTML = '';
    users.forEach(user => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td><code>${user.id}</code></td>
            <td>${user.email}</td>
            <td>
                <button class="action-btn edit-btn" onclick="startEdit('${user.id}', '${user.email}')">Edit</button>
                <button class="action-btn delete-btn" onclick="deleteUser('${user.id}')">Delete</button>
            </td>
        `;
        usersTableBody.appendChild(tr);
    });
}

function showMessage(msg, type = 'success') {
    messageDiv.textContent = msg;
    messageDiv.className = `message ${type}`;
    setTimeout(() => {
        messageDiv.classList.add('hidden');
    }, 5000); // reduced timeout 
}

function startEdit(id, email) {
    userIdInput.value = id;
    emailInput.value = email;
    submitBtn.textContent = 'Update User';
    cancelBtn.classList.remove('hidden');
    emailInput.focus();
}

function resetForm() {
    form.reset();
    userIdInput.value = '';
    submitBtn.textContent = 'Create User';
    cancelBtn.classList.add('hidden');
}

cancelBtn.addEventListener('click', resetForm);

form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = userIdInput.value;
    const email = emailInput.value;

    const endpoint = id ? '/update' : '/create';
    const body = id ? { id, email } : { email };

    try {
        const response = await fetch(`${API_URL}${endpoint}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body)
        });

        if (!response.ok) throw new Error('Operation failed');

        showMessage(id ? 'User updated successfully' : 'User created successfully');
        resetForm();
        fetchUsers();
    } catch (error) {
        showMessage(error.message, 'error');
    }
});

async function deleteUser(id) {
    if (!confirm('Are you sure you want to delete this user?')) return;

    try {
        const response = await fetch(`${API_URL}/delete`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id })
        });

        if (!response.ok) throw new Error('Failed to delete user');

        showMessage('User deleted successfully');
        fetchUsers();
    } catch (error) {
        showMessage(error.message, 'error');
    }
}

// Make functions available globally for onclick handlers
window.startEdit = startEdit;
window.deleteUser = deleteUser;

// Initial load
fetchUsers();