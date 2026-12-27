export type Lang = "es" | "en";

export const COPY = {
  es: {
    nav: {
      portfolio: "Portafolio",
      process: "Proceso",
      calculator: "Cotizador",
      contact: "Contacto",
      dashboard: "Panel",
    },
    hero: {
      eyebrow: "Ilustrador editorial y de libros infantiles",
      title: "Historias ilustradas con calidez, textura y personajes memorables.",
      subtitle:
        "Especializado en acuarela digital y álbum ilustrado completo para editoriales y autores independientes. Tiempo estimado: 5–8 semanas.",
      ctaPrimary: "Encargar un álbum ilustrado",
      ctaSecondary: "Ver portafolio",
      emailLabel: "Contacto directo:",
      availability: "Agenda abierta para proyectos 2026–2027",
    },
    routes: {
      eyebrow: "Dos caminos, un mismo cuidado",
      title: "¿Cómo quieres trabajar conmigo?",
      authors: {
        title: "Para autores",
        desc: "Álbum completo para autopublicación o presentación editorial, con personajes consistentes, proceso por etapas y archivos listos para imprenta.",
        points: ["Cotizador orientativo en USD/EUR", "Personajes, storyboard y color", "Revisiones por etapas"],
        cta: "Cotizar mi álbum",
      },
      publishers: {
        title: "Para editoriales y dirección de arte",
        desc: "Ilustración narrativa con consistencia de personajes, entrega por hitos y presentación clara para evaluar estilo, ritmo y fiabilidad.",
        points: ["Dummy y dobles páginas", "Calendario por etapas", "Archivos finales para producción"],
        cta: "Escribir a Pablo",
      },
    },
    portfolio: {
      title: "Portafolio seleccionado",
      subtitle:
        "Escenas narrativas y estudios de personaje en acuarela digital. Haz clic en cualquier obra para verla en detalle.",
      filters: {
        all: "Todas",
        picture_book: "Libro álbum",
        characters: "Personajes",
        editorial: "Editorial",
      },
      sampleNotice:
        "Mostrando láminas de muestra. Coloca tus fotos (.jpg, .png, .webp) en public/illustrations/ para mostrarlas aquí automáticamente.",
      closeModal: "Cerrar",
      technique: "Técnica",
      category: "Categoría",
      inquireArtwork: "Cotizar un proyecto similar",
    },
    process: {
      title: "Cómo trabajamos tu libro infantil",
      subtitle: "Un proceso claro, transparente y colaborativo desde el primer boceto hasta los archivos listos para imprenta.",
      steps: [
        {
          num: "01",
          title: "Lectura y presupuesto",
          desc: "Revisamos tu manuscrito, público objetivo, formato del libro y definimos un calendario y costo cerrado.",
        },
        {
          num: "02",
          title: "Personajes y storyboard",
          desc: "Diseñamos a los protagonistas y trazamos el guion gráfico completo para validar ritmo y composiciones.",
        },
        {
          num: "03",
          title: "Color en acuarela digital",
          desc: "Ilustramos cada escena con textura orgánica de papel y pigmento, con rondas de revisión en cada etapa.",
        },
        {
          num: "04",
          title: "Entrega lista para imprenta",
          desc: "Exportación en alta resolución (CMYK/RGB, 300 DPI, sangrados) compatible con editoriales, Amazon KDP o IngramSpark.",
        },
      ],
      visualTitle: "Del personaje a la doble página terminada",
      visualLabels: ["Hoja de personajes", "Escena narrativa", "Color y atmósfera", "Doble página"],
    },
    calculator: {
      title: "Cotizador de proyectos de libros infantiles",
      subtitle:
        "Configura las características de tu libro para obtener un rango de inversión orientativo en USD o EUR y enviarme tu consulta.",
      currencyLabel: "Moneda",
      projectTypeLabel: "1. Tipo de proyecto",
      projectTypes: {
        picture_book: {
          title: "Álbum ilustrado completo",
          desc: "Historia ilustrada continua (habitualmente 12–16 dobles páginas o 24–32 páginas).",
        },
        short_story: {
          title: "Cuento corto / Capítulo",
          desc: "Selección puntual de ilustraciones interiores para acompañar el texto.",
        },
        cover_only: {
          title: "Solo portada + personaje",
          desc: "Ilustración principal de cubierta con acabado editorial.",
        },
        character_sheet: {
          title: "Diseño de personajes",
          desc: "Hoja de expresiones, poses y paleta cromática para tu protagonista.",
        },
      },
      countLabel: "2. Cantidad de ilustraciones interiores",
      countHint: "Un álbum estándar suele tener entre 12 y 16 dobles páginas (o 24 páginas).",
      complexityLabel: "3. Formato / nivel de escena",
      complexities: {
        spot: { title: "Viñetas", desc: "Escenas pequeñas integradas con el texto." },
        full_page: { title: "Página completa", desc: "Ilustración a página entera con fondo." },
        spread: { title: "Doble página", desc: "Escena panorámica continua en dos páginas." },
      },
      extrasLabel: "4. Entregables adicionales",
      extras: {
        character_design: "Desarrollo previo de personajes (hoja de poses y expresiones)",
        wrap_cover: "Portada y contraportada envolvente",
        book_layout: "Maquetación y composición tipográfica lista para imprenta",
        commercial_rights: "Cesión de derechos comerciales exclusivos (+25%)",
      },
      timelineLabel: "5. Plazo de entrega",
      timelines: {
        standard: "Estándar",
        rush: "Prioritario (+25%)",
      },
      summary: {
        badge: "Estimación orientativa",
        rangeNote: "El presupuesto final se ajusta según complejidad de fondos y número de personajes.",
        baseLabel: "Dirección de arte y preparación",
        illustrationsLabel: "Ilustraciones interiores",
        extrasLabel: "Extras y derechos",
        rushLabel: "Recargo prioritario",
        timelineLabel: "Tiempo estimado",
        weeksUnit: "semanas",
      },
    },
    form: {
      title: "Solicitar presupuesto detallado",
      subtitle: "Tu configuración del cotizador se adjuntará automáticamente a tu mensaje.",
      name: "Tu nombre",
      namePlaceholder: "Ej. Sofía Martínez",
      email: "Correo electrónico",
      emailPlaceholder: "tu@correo.com",
      clientType: "Tipo de cliente",
      clientTypes: {
        author: "Autor/a independiente",
        publisher: "Editorial / Agencia",
        personal: "Proyecto personal / Regalo",
      },
      ageGroup: "Edad lectora objetivo",
      bookTitle: "Título o idea breve del libro (opcional)",
      bookTitlePlaceholder: "Ej. El viaje de Lena en el bosque",
      message: "Cuéntame sobre tu historia, estilo deseado o fecha límite",
      messagePlaceholder: "Cantidad aproximada de texto, personajes principales, si ya tienes editorial o autopublicación...",
      submit: "Enviar consulta de presupuesto",
      submitting: "Enviando consulta...",
      successTitle: "¡Consulta enviada con éxito!",
      successDesc:
        "Recibí los detalles de tu proyecto y la estimación. Te responderé pronto desde pablomiguel.ilustra@gmail.com.",
      sendAnother: "Enviar otra consulta",
      directMailNote: "¿Prefieres escribir directamente? Haz clic en",
      errorMsg: "No se pudo guardar en el servidor en este momento, pero puedes enviarme la consulta por correo directo.",
      mailtoFallback: "Abrir en mi correo",
    },
    faq: {
      title: "Preguntas frecuentes",
      items: [
        {
          q: "¿Necesito tener el manuscrito terminado?",
          a: "No. Puedes compartir tu historia o idea, la edad lectora y el formato que imaginas; el primer paso es revisar el proyecto y preparar un presupuesto.",
        },
        {
          q: "¿Cómo son las revisiones?",
          a: "Revisamos personajes, storyboard y color por etapas, para validar ritmo y composiciones antes de cerrar cada ilustración. Las rondas exactas se confirman en el presupuesto.",
        },
        {
          q: "¿Qué derechos de uso incluye?",
          a: "El cotizador permite añadir la cesión de derechos comerciales exclusivos. El alcance final de los derechos queda definido en el presupuesto detallado.",
        },
        {
          q: "¿Cómo se organiza el pago?",
          a: "El calendario de pagos se confirma en el presupuesto detallado antes de empezar el proyecto.",
        },
        {
          q: "¿Qué archivos recibo al final?",
          a: "Archivos en alta resolución listos para imprenta, con sangrados, compatibles con editoriales, Amazon KDP o IngramSpark.",
        },
      ],
    },
    subscribe: {
      title: "Disponibilidad para nuevos álbumes",
      desc: "Un correo tranquilo cuando abra hueco para un nuevo proyecto de álbum ilustrado. Sin spam.",
      placeholder: "Tu correo",
      cta: "Avísame",
      success: "Ya estás en la lista. Gracias.",
      error: "No se pudo guardar. Escríbeme directamente por correo.",
    },
    closing: {
      title: "¿Listo para dar vida a tu álbum ilustrado?",
      subtitle: "Cuéntame tu historia y te preparo un presupuesto detallado para un álbum completo.",
      cta: "Encargar un álbum ilustrado",
    },
    footer: {
      rights: "Pablo Miguel Ilustración. Todos los derechos reservados.",
      instagram: "Instagram",
      tiktok: "TikTok",
      dashboard: "Panel privado",
    },
  },
  en: {
    nav: {
      portfolio: "Portfolio",
      process: "Process",
      calculator: "Cost Estimator",
      contact: "Contact",
      dashboard: "Dashboard",
    },
    hero: {
      eyebrow: "Editorial & Children's Book Illustrator",
      title: "Illustrated stories with warmth, texture, and memorable characters.",
      subtitle:
        "Specialized in digital watercolor and complete picture books for publishers and independent authors. Typical timeline: 5–8 weeks.",
      ctaPrimary: "Commission a picture book",
      ctaSecondary: "View portfolio",
      emailLabel: "Direct email:",
      availability: "Booking projects for 2026–2027",
    },
    routes: {
      eyebrow: "Two paths, the same care",
      title: "How would you like to work with me?",
      authors: {
        title: "For authors",
        desc: "A complete picture book for self-publishing or editorial submission, with consistent characters, a staged process and print-ready files.",
        points: ["Indicative USD/EUR estimator", "Characters, storyboard and colour", "Reviews at every stage"],
        cta: "Estimate my picture book",
      },
      publishers: {
        title: "For publishers & art directors",
        desc: "Narrative illustration with character consistency, milestone delivery and a clear presentation for judging style, rhythm and reliability.",
        points: ["Dummy and double-page spreads", "Staged production schedule", "Final files ready for production"],
        cta: "Email Pablo",
      },
    },
    portfolio: {
      title: "Selected Portfolio",
      subtitle:
        "Narrative scenes and character studies crafted in digital watercolor. Click any piece to inspect it up close.",
      filters: {
        all: "All",
        picture_book: "Picture Book",
        characters: "Characters",
        editorial: "Editorial",
      },
      sampleNotice:
        "Showing sample placeholders. Drop your artwork files (.jpg, .png, .webp) into public/illustrations/ to display them automatically.",
      closeModal: "Close",
      technique: "Medium",
      category: "Category",
      inquireArtwork: "Estimate a similar project",
    },
    process: {
      title: "How we bring your children's book to life",
      subtitle: "A clear, collaborative workflow from early thumbnails to print-ready files.",
      steps: [
        {
          num: "01",
          title: "Manuscript & quote",
          desc: "We review your story, target age, trim size, and agree on a fixed schedule and budget.",
        },
        {
          num: "02",
          title: "Characters & storyboard",
          desc: "We design your main characters and sketch the full page-by-page layout to lock pacing.",
        },
        {
          num: "03",
          title: "Digital watercolor art",
          desc: "Each spread is painted with organic paper grain and washes, with review checkpoints along the way.",
        },
        {
          num: "04",
          title: "Print-ready delivery",
          desc: "High-resolution files (300 DPI, bleed included) ready for traditional publishers, KDP, or IngramSpark.",
        },
      ],
      visualTitle: "From character to finished spread",
      visualLabels: ["Character sheet", "Narrative scene", "Color & atmosphere", "Double-page spread"],
    },
    calculator: {
      title: "Children's Book Cost Estimator",
      subtitle:
        "Configure your book details to preview an estimated budget range in USD or EUR and send your inquiry.",
      currencyLabel: "Currency",
      projectTypeLabel: "1. Project type",
      projectTypes: {
        picture_book: {
          title: "Full Picture Book",
          desc: "Complete illustrated book (typically 12–16 spreads or 24–32 pages).",
        },
        short_story: {
          title: "Short Story / Chapter Book",
          desc: "Focused set of interior illustrations paired with your text.",
        },
        cover_only: {
          title: "Cover + Main Character",
          desc: "Editorial-grade cover illustration featuring your protagonist.",
        },
        character_sheet: {
          title: "Character Design Sheet",
          desc: "Expression studies, poses, and color palette for your main character.",
        },
      },
      countLabel: "2. Number of interior illustrations",
      countHint: "A standard picture book usually has 12–16 double spreads (or 24–32 pages).",
      complexityLabel: "3. Scene format / scope",
      complexities: {
        spot: { title: "Spot illustrations", desc: "Smaller vignettes woven around text." },
        full_page: { title: "Full page", desc: "Single-page artwork with full setting." },
        spread: { title: "Double-page spread", desc: "Panoramic two-page illustrated scene." },
      },
      extrasLabel: "4. Additional deliverables",
      extras: {
        character_design: "Character development sheet (poses & expressions)",
        wrap_cover: "Full wrap-around cover (front + spine + back)",
        book_layout: "Print-ready typography & interior book layout",
        commercial_rights: "Full exclusive commercial buyout (+25%)",
      },
      timelineLabel: "5. Delivery timeline",
      timelines: {
        standard: "Standard",
        rush: "Priority / Rush (+25%)",
      },
      summary: {
        badge: "Orientative estimate",
        rangeNote: "Final pricing adapts to background density and number of recurring characters.",
        baseLabel: "Art direction & setup",
        illustrationsLabel: "Interior illustrations",
        extrasLabel: "Add-ons & rights",
        rushLabel: "Priority multiplier",
        timelineLabel: "Estimated timeline",
        weeksUnit: "weeks",
      },
    },
    form: {
      title: "Request a tailored quote",
      subtitle: "Your estimator configuration is attached automatically to your inquiry.",
      name: "Your name",
      namePlaceholder: "e.g. Emma Rivera",
      email: "Email address",
      emailPlaceholder: "you@email.com",
      clientType: "Client type",
      clientTypes: {
        author: "Independent author",
        publisher: "Publisher / Agency",
        personal: "Personal gift / Private project",
      },
      ageGroup: "Target reader age",
      bookTitle: "Working book title or concept (optional)",
      bookTitlePlaceholder: "e.g. Lena's Forest Adventure",
      message: "Tell me about your story, mood, or deadline",
      messagePlaceholder: "Word count, main characters, self-publishing or publisher timeline...",
      submit: "Send quote request",
      submitting: "Sending inquiry...",
      successTitle: "Quote request received!",
      successDesc:
        "I've saved your project specifications and estimate. I'll reply soon from pablomiguel.ilustra@gmail.com.",
      sendAnother: "Send another inquiry",
      directMailNote: "Prefer writing directly? Email",
      errorMsg: "Could not save to the database right now, but you can send your inquiry directly by email.",
      mailtoFallback: "Open in email app",
    },
    faq: {
      title: "Frequently asked questions",
      items: [
        {
          q: "Do I need a finished manuscript?",
          a: "No. Share your story or idea, target reader age and the format you have in mind; the first step is reviewing the project and preparing a quote.",
        },
        {
          q: "How do revisions work?",
          a: "We review characters, storyboard and color in stages, checking pacing and compositions before each illustration is finished. Exact review rounds are confirmed in the quote.",
        },
        {
          q: "What usage rights are included?",
          a: "The estimator can include a full exclusive commercial buyout. Final rights are defined clearly in the tailored quote.",
        },
        {
          q: "How is payment organized?",
          a: "The payment schedule is confirmed in the tailored quote before the project begins.",
        },
        {
          q: "What files do I receive at the end?",
          a: "High-resolution, print-ready files with bleed, compatible with publishers, Amazon KDP or IngramSpark.",
        },
      ],
    },
    subscribe: {
      title: "Picture-book availability",
      desc: "One quiet email when a new picture-book slot opens. No spam.",
      placeholder: "Your email",
      cta: "Notify me",
      success: "You are on the list. Thank you.",
      error: "It could not be saved. Please email me directly.",
    },
    closing: {
      title: "Ready to bring your picture book to life?",
      subtitle: "Tell me about your story and I will prepare a tailored quote for a complete picture book.",
      cta: "Commission a picture book",
    },
    footer: {
      rights: "Pablo Miguel Ilustración. All rights reserved.",
      instagram: "Instagram",
      tiktok: "TikTok",
      dashboard: "Private dashboard",
    },
  },
} as const;
