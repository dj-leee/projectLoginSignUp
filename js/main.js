// 1. Mantenemos las claves y la inicialización aquí (Esto DEBE ejecutarse primero)
const supabaseUrl = 'https://wxcqkoejbhenonwptnsa.supabase.co'; 
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Ind4Y3Frb2VqYmhlbm9ud3B0bnNhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQ4MjQxMTMsImV4cCI6MjA4MDQwMDExM30.ZhrazKXdWkY9PlCFfTmpZKEQrxbf5Ok33fB18VC8--k'; 

// Inicializamos el cliente de Supabase
const supabaseClient = window.supabase.createClient(supabaseUrl, supabaseKey);

// 2. Ejecutamos el resto del código SOLO cuando el HTML esté listo


    // ---------------------------------------------------------------- //
    //                  FUNCIÓN DE REGISTRO (SIGN UP)                   //
    // ---------------------------------------------------------------- //

    // Mueve TODO el código que usa document.getElementById y los eventListeners aquí dentro.
    // ... (Tu código de REGISTRO con btnSignup) ...

    // ... (Dentro de la función DOMContentLoaded)

    
    
    
    
    document.addEventListener('DOMContentLoaded', () => {
        
                // Función para cerrar la sesión
                async function logout() {
                    const { error } = await supabaseClient.auth.signOut();
                    if (!error) {
                        console.log("Sesión cerrada.");
                        alert("Has cerrado sesión.");
                        window.location.reload(); // Recarga la página para ver los formularios de nuevo
                    } else {
                        console.error("Error al cerrar sesión:", error);
                    }
                }
        
        async function getSession() {
            // Le pide a Supabase los datos de la sesión actual almacenada en el navegador
            const { data, error } = await supabaseClient.auth.getSession(); 

            const form = document.getElementById('auth-forms');
    
            if (data.session) {
                // Si hay una sesión activa
                console.log("Usuario conectado:", data.session.user.email);

                form.style.display = 'none';

                document.body.innerHTML += `<h2>Conectado como: ${data.session.user.email}</h2><button id="btnLogout">Salir</button>`;
                // Configura el botón de cierre de sesión
                document.getElementById('btnLogout').addEventListener('click', logout);
            } else {
                document.body.style.display = 'none';
                form.style.display = 'flex';
                console.log("No hay usuario activo.");
                // Muestra los formularios de login/registro
            }
        }

        

        getSession(); // Verifica si hay una sesión activa al cargar la página


    document.getElementById('btnSignup').addEventListener('click', async (event) => {
        event.preventDefault();
        
        const email = document.getElementById('signup-email').value;
        const password = document.getElementById('signup-password').value;
        const messageElement = document.getElementById('signup-message');
        
        messageElement.textContent = 'Registrando...';

        const { data, error } = await supabaseClient.auth.signUp({
            email: email,
            password: password,
        });

        if (error) {
            messageElement.textContent = `❌ Error: ${error.message}`;
            messageElement.style.color = 'red';
        } else if (data.user && data.user.identities.length === 0) {
            messageElement.textContent = '✅ Cuenta creada. ¡Revisa tu correo para confirmar!';
            messageElement.style.color = 'orange';
        } else {
            messageElement.textContent = '✅ ¡Registro exitoso! Ya puedes iniciar sesión.';
            messageElement.style.color = 'green';
        }
    });


    // ---------------------------------------------------------------- //
    //                 FUNCIÓN DE INICIO DE SESIÓN (SIGN IN)            //
    // ---------------------------------------------------------------- //

    // ... (Tu código de LOGIN con btnLogin) ...
    document.getElementById('btnLogin').addEventListener('click', async (event) => {
        event.preventDefault();

        const email = document.getElementById('login-email').value;
        const password = document.getElementById('login-password').value;
        const messageElement = document.getElementById('login-message');
        
        messageElement.textContent = 'Iniciando sesión...';

        const { data, error } = await supabaseClient.auth.signInWithPassword({
            email: email,
            password: password,
        });

        if (error) {
            messageElement.textContent = `❌ Error al entrar: ${error.message}`;
            messageElement.style.color = 'red';
        } else {
            messageElement.textContent = `🎉 ¡Hola, ${data.user.email}! Sesión iniciada.`;
            messageElement.style.color = 'green';
            console.log("Datos del usuario:", data.user);
        }
    });
});