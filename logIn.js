import supabase from "./config.js";

let signIn = document.getElementById("signIn")
let semail = document.getElementById("email")
let spass = document.getElementById("pass")

async function Signin(e) {
    e.preventDefault()

    try {
        if(!semail.value){
            alert("Enter your email")
            return
        }
        else if(!spass.value){
            alert("Enter your password")
            return
        }

        const { data, error } = await supabase.auth.signInWithPassword({
            email: semail.value,
            password: spass.value,
        })

        if(error){
            console.log(error.message);
            // ERROR FIX: Better error message
            alert("Invalid email or password. Please check your credentials.");
        }
        else {
            // Check if admin - FIXED: Better admin check
            if (data.user.email === "adminzainab@gmail.com") {
                Swal.fire({
                    title: "Admin Login Successfully",
                    theme: "dark",
                    showConfirmButton: true,
                    timer: 3000,
                }).then(() => {
                    location.href = "admin.html";
                });
            } else {
                // Normal user - FIXED: Added proper user redirection
                Swal.fire({
                    title: "Log In Successfully",
                    theme: "dark",
                    showConfirmButton: true,
                    timer: 3000,
                }).then(() => {
                    location.href = "startSurvey.html";
                });
            }
        }
    } catch (err) {
        console.log(err);
        alert("Login failed. Please try again.");
    }
}

signIn && signIn.addEventListener('submit',Signin)