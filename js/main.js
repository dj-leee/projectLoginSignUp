// ======================================================================
// 1. INICIALIZACIÓN DE SUPABASE
// ======================================================================
const supabaseUrl = 'https://wxcqkoejbhenonwptnsa.supabase.co'; 
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Ind4Y3Frb2VqYmhlbm9ud3B0bnNhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQ4MjQxMTMsImV4cCI6MjA4MDQwMDExM30.ZhrazKXdWkY9PlCFfTmpZKEQrxbf5Ok33fB18VC8--k';

const supabase = window.supabase.createClient(supabaseUrl, supabaseKey); 

// ======================================================================
// 2. LÓGICA DE LA APLICACIÓN
// ======================================================================
document.addEventListener('DOMContentLoaded', () => {

    // --- DECLARAR TODAS LAS FUNCIONES PRIMERO ---
    
    // Función para cerrar sesión
    async function logout() {
        const { error } = await supabase.auth.signOut();
        if (!error) {
            alert("Has cerrado sesión.");
            window.location.reload(); 
        } else {
            console.error("Error al cerrar sesión:", error);
        }
    }

    // Función para guardar una nota
    async function guardarNota(titulo, contenido) {
        const { data, error } = await supabase
            .from('notas') 
            .insert([{ titulo, contenido }])
            .select();

        if (error) {
            console.error('Error al guardar la nota:', error.message);
            alert(`Error: ${error.message}`);
            return null;
        } else {
            console.log('Nota guardada:', data);
            alert('✅ Nota guardada con éxito!');
            await leerNotas(); // Actualiza la lista de notas
            return data;
        }
    }

    // Función para leer todas las notas del usuario
    async function leerNotas() {
        const { data, error } = await supabase
            .from('notas')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) {
            console.error('Error al leer notas:', error);
            return;
        }

        // Mostrar las notas en el contenedor
        const notesContainer = document.getElementById('notes-list');
        if (!notesContainer) return;

        if (data.length === 0) {
            notesContainer.innerHTML = '<p>No tienes notas aún. ¡Crea tu primera nota!</p>';
        } else {
            notesContainer.innerHTML = data.map(nota => `
                <div class="note-item">
                    <h3>${nota.titulo}</h3>
                    <p>${nota.contenido}</p>
                    <small>Creada: ${new Date(nota.created_at).toLocaleString()}</small>
                    <button onclick="eliminarNota('${nota.id}')">Eliminar</button>
                </div>
            `).join('');
        }
    }

    // Función para eliminar una nota
    window.eliminarNota = async function(id) {
        if (!confirm('¿Estás seguro de eliminar esta nota?')) return;

        const { error } = await supabase
            .from('notas')
            .delete()
            .eq('id', id);

        if (error) {
            alert(`Error al eliminar: ${error.message}`);
        } else {
            alert('Nota eliminada');
            await leerNotas();
        }
    }

    // Función para mostrar la interfaz según el estado de sesión
    async function getSession() {
        const { data, error } = await supabase.auth.getSession(); 
        const forms = document.getElementById('auth-forms'); 
        const appContent = document.getElementById('app-content');
        
        if (data.session) {
            // Usuario CONECTADO
            forms.style.display = 'none';
            appContent.style.display = 'block';
            
            // Mostrar email del usuario
            document.getElementById('user-email').textContent = data.session.user.email;
            
            // Cargar las notas
            await leerNotas();
            
        } else {
            // Usuario DESCONECTADO
            forms.style.display = 'flex';
            appContent.style.display = 'none';
        }
    }

    // --- CONFIGURAR LISTENERS DE BOTONES ---

    // Botón de Logout
    document.getElementById('btnLogout')?.addEventListener('click', logout);

    // Botón para guardar nota
    document.getElementById('btnSaveNote')?.addEventListener('click', async () => {
        const titleInput = document.getElementById('note-title');
        const contentInput = document.getElementById('note-content');
        
        const titulo = titleInput.value.trim();
        const contenido = contentInput.value.trim();
        
        if (titulo && contenido) {
            await guardarNota(titulo, contenido);
            // Limpiar campos
            titleInput.value = '';
            contentInput.value = '';
        } else {
            alert('Por favor, completa el título y el contenido.');
        }
    });

    // Botón de Registro
    document.getElementById('btnSignup')?.addEventListener('click', async (event) => {
        event.preventDefault();
        const email = document.getElementById('signup-email').value;
        const password = document.getElementById('signup-password').value;
        const messageElement = document.getElementById('signup-message');
        
        messageElement.textContent = 'Registrando...';
        const { data, error } = await supabase.auth.signUp({ email, password });

        if (error) {
            messageElement.textContent = `❌ Error: ${error.message}`;
        } else if (data.user && data.user.identities.length === 0) {
            messageElement.textContent = '✅ Cuenta creada. ¡Revisa tu correo para confirmar!';
        } else {
            messageElement.textContent = '✅ ¡Registro exitoso! Ya puedes iniciar sesión.';
        }
    });

    // Botón de Login
    document.getElementById('btnLogin')?.addEventListener('click', async (event) => {
        event.preventDefault();
        const email = document.getElementById('login-email').value;
        const password = document.getElementById('login-password').value;
        const messageElement = document.getElementById('login-message');
        
        messageElement.textContent = 'Iniciando sesión...';
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });

        if (error) {
            messageElement.textContent = `❌ Error: ${error.message}`;
        } else {
            messageElement.textContent = '✅ Sesión iniciada. Recargando...';
            window.location.reload();
        }
    });
    
    // --- INICIAR LA APLICACIÓN ---
    getSession(); 
});