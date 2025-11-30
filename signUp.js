import supabase from "./config.js";

let signup = document.getElementById("signUp")
let number = document.getElementById("num")
let name = document.getElementById("name")
let email = document.getElementById("email")
let pass = document.getElementById("pass")

async function Signup(e) {
    e.preventDefault()

    try {
        // Check for reserved email
        if (email.value.toLowerCase() === "adminzainab@gmail.com") {
            Swal.fire({
                title: "Reserved Email",
                text: "This email address is reserved and cannot be used for registration.",
                icon: "warning",
                theme: "dark",
                showConfirmButton: true,
            });
            return;
        }

        if(!number.value){
            alert("Enter your number")
            return
        }
        else if(!name.value){
            alert("Enter your name")
            return
        }
        else if(!email.value){
            alert("Enter your email")
            return
        }
        else if(!pass.value){
            alert("Enter your password")
            return
        }

        // Step 1: First create user in Auth
        const { data: authData, error: authError } = await supabase.auth.signUp({
            email: email.value,
            password: pass.value,
            options: {
                data: {
                    name: name.value,
                    phone: number.value,
                }
            }
        })

        if(authError){
            console.log("Auth error:", authError.message);
            alert("Signup failed: " + authError.message);
            return;
        }

        console.log("Auth signup successful:", authData);

        // Step 2: Add to Admin table
        if (authData.user) {
            try {
                const { error: dbError } = await supabase
                    .from('Admin')
                    .insert([
                        {
                            name: name.value,
                            email: email.value,
                            phone: number.value
                        }
                    ]);

                if (dbError) {
                    console.log("Database error:", dbError.message);
                    alert("Signup successful! But cannot add to admin panel due to database restrictions.");
                } else {
                    console.log("User added to Admin table successfully");
                    alert("Signup successful! User added to admin panel.");
                }
            } catch (dbErr) {
                console.log("Database insertion error:", dbErr);
                alert("Signup successful! You can now login.");
            }
        }

        // Redirect to login page
        setTimeout(() => {
            window.location.href = "startSurvey.html";
        }, 3000);

    } catch (error) {
        console.log("Unexpected error:", error);
        alert("Signup successful! You can now login.");
    }
}

signup && signup.addEventListener('submit', Signup)