import supabase from "./config.js";

// DOM Elements
const usersList = document.getElementById('usersList');
const logOut = document.getElementById('logOut');
const userCount = document.getElementById('userCount');
const userName = document.getElementById('userName');
const surveyManagement = document.getElementById('surveyManagement');

// Modal variable
let editUserModal;

// Initialize Modals
function initializeModals() {
    editUserModal = new bootstrap.Modal(document.getElementById('editUserModal'));
}

// Check Admin Authentication
async function checkAdminAuth() {
    try {
        const { data: { user }, error } = await supabase.auth.getUser();
        
        if (error || !user) {
            window.location.href = 'logIn.html';
            return;
        }
        
        if (user.email !== "adminzainab@gmail.com") {
            window.location.href = 'home.html';
            return;
        }
        
        if (user.user_metadata && user.user_metadata.name) {
            userName.textContent = user.user_metadata.name;
        } else {
            userName.textContent = "Admin";
        }
    } catch (error) {
        console.error('Auth error:', error);
        window.location.href = 'logIn.html';
    }
}

// Load users from Admin table
async function loadUsers() {
    try {
        const { data: users, error } = await supabase
            .from('Admin')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) {
            console.error('Error loading users:', error);
            usersList.innerHTML = `
                <div class="alert alert-warning">
                    <h5>Cannot Load Users</h5>
                    <p>Please make sure:</p>
                    <ol>
                        <li>'Admin' table exists in Supabase</li>
                        <li>RLS is disabled for Admin table</li>
                        <li>Table has columns: id, name, email, phone, created_at</li>
                    </ol>
                    <p class="mb-0"><strong>Error:</strong> ${error.message}</p>
                </div>
            `;
            return;
        }

        displayUsers(users);

    } catch (error) {
        console.error('Error:', error);
        usersList.innerHTML = '<div class="alert alert-danger">Failed to load users</div>';
    }
}

// Display users in the UI
function displayUsers(users) {
    usersList.innerHTML = '';
    
    if (!users || users.length === 0) {
        usersList.innerHTML = '<div class="alert alert-info">No users found. Sign up some users first.</div>';
        userCount.textContent = 'Total Users: 0';
        return;
    }

    userCount.textContent = `Total Users: ${users.length}`;

    users.forEach(user => {
        const userCard = document.createElement('div');
        userCard.className = 'user-card bg-dark p-3 mb-3 rounded';
        
        userCard.innerHTML = `
            <div class="row align-items-center">
                <div class="col-md-8">
                    <h5 class="text-warning">${user.name || 'No Name'}</h5>
                    <p class="mb-1"><strong>Email:</strong> ${user.email}</p>
                    <p class="mb-1"><strong>Phone:</strong> ${user.phone || 'N/A'}</p>
                    <p class="mb-0 text-muted"><small>Created: ${new Date(user.created_at).toLocaleString()}</small></p>
                </div>
                <div class="col-md-4 text-end">
                    <button class="btn btn-warning btn-sm me-1" onclick="editUser('${user.id}')">
                        <i class="fas fa-edit"></i> Edit
                    </button>
                    <button class="btn btn-danger btn-sm" onclick="deleteUser('${user.id}')">
                        <i class="fas fa-trash"></i> Delete
                    </button>
                </div>
            </div>
        `;
        usersList.appendChild(userCard);
    });
}

// Edit User
window.editUser = async function(userId) {
    try {
        const { data: user, error } = await supabase
            .from('Admin')
            .select('*')
            .eq('id', userId)
            .single();

        if (error) throw error;

        document.getElementById('editUserId').value = user.id;
        document.getElementById('editUserName').value = user.name;
        document.getElementById('editUserEmail').value = user.email;
        document.getElementById('editUserPhone').value = user.phone || '';

        editUserModal.show();

    } catch (error) {
        alert("Could not load user data: " + error.message);
    }
}

// Update User
window.updateUser = async function() {
    const userId = document.getElementById('editUserId').value;
    const name = document.getElementById('editUserName').value;
    const email = document.getElementById('editUserEmail').value;
    const phone = document.getElementById('editUserPhone').value;

    if (!name || !email) {
        alert("Name and Email are required");
        return;
    }

    try {
        const { error } = await supabase
            .from('Admin')
            .update({ name, email, phone })
            .eq('id', userId);

        if (error) throw error;

        Swal.fire({
            title: "User Updated Successfully",
            theme: "dark",
            showConfirmButton: true,
            timer: 3000,
        });
        editUserModal.hide();
        loadUsers();

    } catch (error) {
        alert("Could not update user: " + error.message);
    }
}

// Delete User
window.deleteUser = async function(userId) {
    if (!confirm("Are you sure you want to delete this user?")) {
        return;
    }

    try {
        const { error } = await supabase
            .from('Admin')
            .delete()
            .eq('id', userId);

        if (error) throw error;

        Swal.fire({
            title: "User Deleted Successfully",
            theme: "dark",
            showConfirmButton: true,
            timer: 3000,
        });
        loadUsers();

    } catch (error) {
        alert("Could not delete user: " + error.message);
    }
}

// Navigate to Survey Management
function goToSurveyManagement() {
    window.location.href = 'survey.html';
}

// Logout Function
async function logOutUser(e) {
    e.preventDefault();
    try {
        const { error } = await supabase.auth.signOut();
        if (error) {
            console.log(error);
        } else {
            Swal.fire({
                title: "Log Out Successfully",
                theme: "dark",
                showConfirmButton: true,
                timer: 3000,
            }).then(() => {
                location.href = "logIn.html";
            });
        }
    } catch (err) {
        console.log(err);
    }
}

// Initialize
document.addEventListener('DOMContentLoaded', async function() {
    initializeModals();
    await checkAdminAuth();
    await loadUsers();
    logOut.addEventListener('click', logOutUser);
    surveyManagement.addEventListener('click', goToSurveyManagement);
});