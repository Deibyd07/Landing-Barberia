# BarberStudio - Landing Page Premium

Una landing page moderna, profesional y altamente responsiva diseñada para **BarberStudio**, una barbería de lujo ubicada en Las Palmas de Gran Canaria, España.

## 🚀 Características Principales

- **Diseño Premium & Dark Mode**: Interfaz elegante con fondo oscuro (Dark Luxury) y detalles dorados.
- **Glassmorphism**: Uso avanzado de fondos desenfocados y transparencias en la barra de navegación y tarjetas.
- **Totalmente Responsiva**: Adaptable a dispositivos móviles, tablets y monitores de escritorio.
- **Animaciones Suaves**: Efectos de entrada al hacer scroll (fade-up, fade-in, slide-left, etc.), parallax en la imagen principal y animaciones de contadores.
- **Carruseles Interactivos**: 
  - **Galería de Trabajos**: Visor automático de cortes destacados con transición "fade".
  - **Testimonios**: Carrusel deslizante de reseñas de clientes con navegación manual y soporte touch para móviles.
- **Integración con WhatsApp**: Botones de reserva directos que abren WhatsApp con un mensaje predefinido (ideal para agendar citas rápidamente).
- **Sección de Contacto & Geolocalización**: Formulario de consultas, datos de contacto (teléfono, email, horario) e integración real con Google Maps apuntando a la dirección física.

## 🛠️ Tecnologías Utilizadas

Este proyecto fue construido utilizando tecnologías web estándar sin necesidad de dependencias externas complejas o frameworks, asegurando una carga rápida y un fácil mantenimiento:

- **HTML5**: Estructura semántica.
- **CSS3**: Variables nativas, Flexbox, CSS Grid, media queries y transiciones personalizadas.
- **Vanilla JavaScript**: Lógica para los carruseles, menú móvil, efectos de scroll (IntersectionObserver) y simulación del formulario de contacto.
- **Phosphor Icons**: Biblioteca de iconos minimalistas (cargada mediante CDN).
- **Google Fonts**: Tipografías _Playfair Display_ y _Inter_.

## 📂 Estructura del Proyecto

```text
/
├── index.html        # Estructura principal y contenido de la página.
├── styles.css        # Hoja de estilos con variables, diseño responsivo y animaciones.
├── script.js         # Lógica interactiva (Scroll, carruseles, contadores, menú móvil).
└── images/           # Carpeta que contiene las imágenes generadas y optimizadas:
    ├── hero-bg.png
    ├── about.png
    ├── services.png
    ├── gallery-1.png
    ├── gallery-2.png
    └── gallery-3.png
```

## 💻 Instalación y Uso

Dado que es un proyecto estático, no necesitas un entorno de Node.js ni compilar código.

1. **Clona el repositorio:**
   ```bash
   git clone https://github.com/Deibyd07/Landing-Barberia.git
   ```
2. **Navega a la carpeta del proyecto:**
   ```bash
   cd Landing-Barberia
   ```
3. **Inicia el servidor local:**
   - Puedes utilizar extensiones como **Live Server** en VSCode.
   - O mediante un servidor HTTP de Python:
     ```bash
     python -m http.server 3000
     ```
   - O simplemente abre el archivo `index.html` directamente en tu navegador.

## 📝 Próximos Pasos (Opcional)

Si deseas llevar el proyecto al siguiente nivel, puedes considerar:
- **Backend para el Formulario**: Conectar el formulario de contacto usando servicios como EmailJS, Formspree, o un backend propio para recibir emails reales.
- **Despliegue (Deploy)**: Subir el código a plataformas gratuitas de hosting estático como **Vercel**, **Netlify**, o **GitHub Pages**.
- **SEO Local**: Agregar etiquetas meta dinámicas y esquema JSON-LD para SEO local en Canarias.

---
*Desarrollado para BarberStudio.*
