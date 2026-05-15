# Next cut agency - Landing Page para Barberías

Landing page moderna y responsiva enfocada en vender un **chatbot de agendamiento de citas** para barberías. El objetivo es ayudar a los negocios a mejorar su flujo de trabajo y crecer con automatización.

## 🚀 Características Principales

- **Propuesta B2B clara**: Mensajes orientados a dueños y gerentes de barberías.
- **Sección de funcionalidades**: Chatbot, agenda inteligente, recordatorios, pagos e integraciones.
- **Casos reales**: Carrusel de testimonios con enfoque en resultados de negocio.
- **CTA y WhatsApp**: Llamados a la acción para solicitar demo.
- **Formulario de demo**: Captura de leads con interés principal y mensaje.
- **Diseño responsivo**: Adaptable a móviles, tablets y escritorio con animaciones suaves.

## 🛠️ Tecnologías Utilizadas

Este proyecto fue construido utilizando tecnologías web estándar sin necesidad de dependencias externas complejas o frameworks, asegurando una carga rápida y un fácil mantenimiento:

- **HTML5**: Estructura semántica.
- **CSS3**: Variables nativas, Flexbox, CSS Grid, media queries y transiciones personalizadas.
- **Vanilla JavaScript**: Lógica para los carruseles, menú móvil, efectos de scroll (IntersectionObserver) y simulación del formulario de contacto.
- **Phosphor Icons**: Biblioteca de iconos minimalistas (cargada mediante CDN).
- **Google Fonts**: Tipografías _Fraunces_ y _Manrope_.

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
- **Backend para el formulario**: Conectar el formulario de demo con EmailJS, Formspree o un backend propio.
- **Analítica de conversión**: Medir clics a WhatsApp y envíos del formulario.
- **Planes y pricing reales**: Agregar una sección de planes con valores dinámicos.
- **SEO B2B**: Incluir esquema JSON-LD para software/servicios.

---
*Desarrollado para Next cut agency.*
