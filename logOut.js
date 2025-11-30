import supabase from "./config.js";

let button = document.getElementById("btn")

async function logOut() {
    try {
    const { error } = await supabase.auth.signOut()

    if(error){
        console.log(error)
    }
    else{
        location.href="logIn.html"
    }
        
    } catch (error) {
        console.log(error);
        
    }

}

button && button.addEventListener('click',logOut) 