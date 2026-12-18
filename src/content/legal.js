/**
 * Documentos legales (Aviso de Privacidad + Términos y Condiciones). Plantillas
 * base orientadas a México (LFPDPPP). Datos: RenBotIA, operado por el Equipo
 * RenBotIA (responsable legal: persona física en Durango, México), contacto servicios@renbotia.com, dominio renbotia.com.
 *
 * NOTA para el operador: son una base razonable para un MVP; conviene que un
 * profesional legal las revise antes de escalar con clientes de paga.
 */
export const LEGAL = {
  privacidad: {
    slug: 'privacidad',
    title: 'Aviso de Privacidad',
    updated: '18 de diciembre de 2026',
    description:
      'Aviso de Privacidad de RenBotIA: qué datos recabamos, para qué, con quién los compartimos y cómo ejercer tus derechos ARCO.',
    intro:
      'En RenBotIA valoramos tu privacidad. Este Aviso explica qué datos personales tratamos, con qué fines y cómo puedes ejercer tus derechos, conforme a la Ley Federal de Protección de Datos Personales en Posesión de los Particulares (LFPDPPP) de México.',
    sections: [
      {
        h: '1. Responsable de tus datos',
        p: [
          'El responsable del tratamiento de tus datos es el Equipo RenBotIA, que opera el servicio “RenBotIA” (en adelante, “RenBotIA”, “nosotros”) a través de su responsable legal, una persona física con domicilio en Durango, México. Puedes contactarnos en cualquier momento en servicios@renbotia.com.',
        ],
      },
      {
        h: '2. Qué datos recabamos',
        p: ['Tratamos dos tipos de datos:'],
        ul: [
          'De la cuenta: tu nombre y apellido, correo electrónico, una contraseña (que guardamos cifrada) y los datos de tu negocio (nombre, giro, número de WhatsApp). Los datos de tu tarjeta los procesa y resguarda directamente nuestro proveedor de pagos (Stripe); RenBotIA no almacena el número de tu tarjeta, solo su marca, los últimos 4 dígitos y su vencimiento para que puedas identificarla.',
          'Del funcionamiento del bot: el contenido de las conversaciones que tu bot atiende, que puede incluir datos que tus propios clientes proporcionen. Respecto de esos datos de terceros, tú eres el responsable y RenBotIA actúa como encargado que los trata por tu cuenta y siguiendo tus instrucciones.',
          'De las conexiones con Meta: si conectas WhatsApp Business, tu Página de Facebook (Messenger) o tu cuenta profesional de Instagram, guardamos los identificadores de esa cuenta o Página y el token de acceso que Meta nos otorga para recibir y responder los mensajes que tus clientes envían. De quienes escriben a tu Página o a tu Instagram guardamos el identificador que Meta asigna para esa cuenta, su nombre público y el contenido de sus mensajes, únicamente para que tu bot les responda y puedas ver la conversación en tu panel.',
          'No recabamos de forma deliberada datos personales sensibles.',
        ],
      },
      {
        h: '3. Para qué usamos tus datos',
        p: ['Finalidades primarias (necesarias para el servicio):'],
        ul: [
          'Crear y administrar tu cuenta y tu negocio.',
          'Operar el bot y el simulador con la información que configuras.',
          'Procesar tus pagos y enviarte comprobantes.',
          'Darte soporte y avisarte de eventos del servicio (por ejemplo, crédito bajo).',
        ],
        p2: [
          'Finalidades secundarias: mejorar el servicio y comunicarte novedades. Puedes oponerte a estas últimas escribiéndonos a servicios@renbotia.com sin que afecte tu uso del servicio.',
        ],
      },
      {
        h: '4. Con quién compartimos datos',
        p: [
          'Nos apoyamos en proveedores que tratan datos por nuestra cuenta (encargados) únicamente para prestar el servicio: procesamiento de inteligencia artificial (Anthropic — Claude), pagos (Stripe), envío de correos (Resend), alojamiento y base de datos, y las plataformas de mensajería de Meta (WhatsApp Business, Facebook Messenger e Instagram) por las que tu bot recibe y envía mensajes. Solo si aceptas las cookies de medición, compartimos con Meta y Google, para medir nuestras campañas de publicidad, el aviso de que te registraste, conectaste un canal o realizaste un pago, junto con tu correo en forma cifrada (hash) y un identificador; no compartimos el contenido de tus conversaciones. Si no las aceptas, las etiquetas de Google solo envían señales anónimas, sin cookies ni identificadores personales, que Google usa para estimar de forma agregada los resultados de las campañas. No vendemos tus datos personales a terceros.',
        ],
      },
      {
        h: '5. Tus derechos ARCO',
        p: [
          'Tienes derecho a Acceder, Rectificar, Cancelar u Oponerte al tratamiento de tus datos, así como a revocar tu consentimiento. Para ejercerlos, escríbenos a servicios@renbotia.com indicando tu solicitud y un medio para contactarte; atenderemos tu petición en los plazos que marca la ley.',
        ],
      },
      {
        h: '6. Eliminación de tu cuenta y tus datos',
        p: [
          'Puedes eliminar tu cuenta y todos tus datos en cualquier momento, tú mismo, desde el panel: entra a Perfil y usa la opción “Eliminar cuenta”. La eliminación es permanente e inmediata.',
          'Al eliminar tu cuenta borramos: tu perfil de usuario, tu negocio, la configuración y el entrenamiento del bot, el historial de conversaciones, tus registros de gestión (citas, pedidos, prospectos), tu perfil de facturación y la tarjeta guardada en nuestro proveedor de pagos, y la conexión con WhatsApp. Una vez eliminada, no podremos recuperar esta información.',
        ],
        p2: [
          'Si conectaste tu cuenta mediante Facebook o WhatsApp (Meta), también puedes consultar el procedimiento en renbotia.com/eliminar-datos. Si necesitas ayuda o no puedes acceder a tu cuenta, escríbenos a servicios@renbotia.com.',
        ],
      },
      {
        h: '7. Cookies y almacenamiento local',
        p: [
          'Usamos cookies y almacenamiento local necesarios para que el servicio funcione. Las cookies de medición de campañas son opcionales: solo se activan si las aceptas en el aviso de cookies, y puedes cambiar tu decisión cuando quieras desde "Preferencias de cookies" al pie de cada página. No vendemos tu navegación a anunciantes.',
        ],
        ul: [
          'Cookies de sesión (propias): mantienen tu sesión iniciada de forma segura y, si lo eliges, recuerdan tu dispositivo para no pedirte el código de verificación cada vez.',
          'Almacenamiento local: recuerda preferencias como el tema claro u oscuro.',
          'Pagos (Stripe): al pagar o guardar una tarjeta, Stripe usa cookies propias para prevenir fraudes.',
          'Inicio de sesión con Google y conexión con Meta: solo si usas “Continuar con Google” o conectas tus canales de Facebook, Instagram o WhatsApp, esos servicios pueden usar sus propias cookies conforme a sus políticas.',
          'Estadísticas de visitas: usamos Cloudflare Web Analytics, que no usa cookies ni identifica a las personas.',
          'Medición de campañas (opcional, con tu consentimiento): Google (Tag Manager y Google Ads) y Meta (Píxel) usan cookies para saber qué anuncio te trajo y si te registraste o contrataste un plan. También guardamos de qué campaña llegaste (parámetros UTM) para medir nuestros resultados. Si eliges "Solo necesarias", el Píxel de Meta no se carga y Google no guarda cookies: solo recibe señales anónimas para estimar resultados de forma agregada.',
        ],
        p2: [
          'Puedes borrar o bloquear las cookies desde la configuración de tu navegador; si bloqueas las de sesión no podrás iniciar sesión en el panel.',
        ],
      },
      {
        h: '8. Conservación de los datos',
        p: [
          'Conservamos tus datos mientras tu cuenta esté activa y durante el tiempo necesario para cumplir obligaciones legales. Si eliminas tu cuenta, borramos tus datos de inmediato, salvo lo que la ley exija conservar. Las conversaciones que atiende el bot (WhatsApp, Messenger, Instagram, el chat de tu sitio web y el simulador) se eliminan automáticamente tras 30 días sin actividad.',
        ],
      },
      {
        h: '9. Cambios a este aviso',
        p: [
          'Podemos actualizar este Aviso de Privacidad. Publicaremos la versión vigente en renbotia.com/privacidad, indicando la fecha de la última actualización.',
        ],
      },
      {
        h: '10. Consentimiento',
        p: [
          'Al registrarte y usar RenBotIA, manifiestas que leíste y aceptas este Aviso de Privacidad.',
        ],
      },
    ],
  },

  terminos: {
    slug: 'terminos',
    title: 'Términos y Condiciones',
    updated: '22 de noviembre de 2026',
    description:
      'Términos y Condiciones de uso de RenBotIA: qué es el servicio, planes y pagos, uso aceptable, contenido generado por IA y responsabilidades.',
    intro:
      'Estos Términos y Condiciones regulan el uso de RenBotIA. Al crear una cuenta o utilizar el servicio, aceptas estos términos en su totalidad.',
    sections: [
      {
        h: '1. El servicio',
        p: [
          'RenBotIA ofrece un asistente de atención por WhatsApp con inteligencia artificial que responde con la información que tú configuras para tu negocio, además de un simulador para probarlo, herramientas de entrenamiento, planes de suscripción y paquetes de créditos.',
        ],
      },
      {
        h: '2. Tu cuenta',
        p: [
          'Eres responsable de la veracidad de la información que proporcionas y del resguardo de tus credenciales. Cualquier actividad realizada desde tu cuenta se presume hecha por ti. Avísanos de inmediato a servicios@renbotia.com si detectas un uso no autorizado.',
        ],
      },
      {
        h: '3. Planes, créditos y pagos',
        p: [
          'Ofrecemos planes de suscripción y paquetes de créditos (tokens de uso), en pesos mexicanos con IVA incluido, procesados por nuestro proveedor de pagos (Stripe). Los créditos se consumen conforme al uso del bot: a mayor cantidad de información y contexto configurados, y al enviar o interpretar imágenes, el bot consume más tokens, por la naturaleza propia de la inteligencia artificial y del manejo de contexto y caché. Salvo que la ley disponga lo contrario y salvo la garantía del plan anual descrita abajo, los pagos no son reembolsables. Puedes cancelar la renovación cuando quieras; conservarás el acceso hasta que termine el periodo ya pagado.',
          'Límites de cada plan: Free incluye 50,000 tokens de IA al mes y hasta 5 preguntas frecuentes; Pro, 1,000,000 de tokens al mes y hasta 20 preguntas frecuentes; Elite, 5,000,000 de tokens al mes y preguntas frecuentes ilimitadas. El módulo de Gestión (agenda de citas, reservaciones, pedidos y registro de prospectos con disponibilidad real) solo está incluido en Elite. Cuando hablamos de conversaciones al mes (aproximadamente 10 en Free, 200 en Pro y 1,000 en Elite) es una estimación, no un límite garantizado: el número real depende de la extensión de cada conversación y del contexto configurado, y el límite que aplica es el de tokens. Los beneficios vigentes de cada plan se publican en renbotia.com/precios.',
          'Tarjeta y renovación automática: para comprar un plan o créditos primero guardas una tarjeta, que procesa y resguarda Stripe (RenBotIA solo conserva la marca, los últimos 4 dígitos y la fecha de vencimiento para identificarla). Los planes mensuales se renuevan automáticamente cada mes y se cobran a esa tarjeta en la fecha de renovación; te avisamos por correo unos días antes con el monto y la fecha. Si el cobro no se puede realizar, te avisamos y lo reintentamos cada día durante 7 días; si para entonces no se resuelve, tu cuenta pasa al plan Free, conservando tu bot, tu entrenamiento y los créditos que hayas comprado. Puedes cambiar tu tarjeta en cualquier momento desde Facturación; para quitarla sin reemplazo, primero cancela la renovación.',
          'Plan anual: puedes pagar Pro o Elite por adelantado por 12 meses. Tu cupo de créditos de IA se renueva cada mes durante el año, sin cargos adicionales. Al terminar el año, el plan se renueva automáticamente por otros 12 meses con la misma tarjeta; te avisamos por correo 15 y 3 días antes con el monto y la fecha. Puedes cancelar la renovación, bajar de plan o pasar a mensual en cualquier momento: el cambio aplica al terminar el año ya pagado y conservas tu plan hasta entonces. Si mejoras a un plan mayor a mitad del año, pagas solo la diferencia proporcional por los meses que faltan y tu fecha de renovación no cambia. Si contratas el plan mensual de un plan que ya pagas y pasas a anual, el año empieza al terminar tu mes ya pagado.',
          'Precio de fundador: el plan anual contratado hasta el 31 de enero de 2027 (hora del centro de México) cuesta el equivalente a 9 meses del precio mensual vigente y cubre 12 meses. Ese precio se conserva en cada renovación anual mientras renueves sin interrupción en plan anual; si cancelas, bajas a Free o pasas a mensual, dejas de tenerlo. Después de esa fecha, el plan anual cuesta el equivalente a 10 meses.',
          'Garantía de 30 días del plan anual: dentro de los 30 días naturales siguientes a tu primera compra de un plan anual puedes pedir, desde Facturación, el reembolso completo de lo que pagaste por ese año (incluidas las mejoras de plan hechas dentro de ese plazo). Tu cuenta pasa al plan Free al momento, conservando tu bot, tu configuración y los créditos extra que hayas comprado. La garantía aplica una sola vez por negocio y no aplica a renovaciones. El reembolso se hace a la misma tarjeta y, según tu banco, puede tardar de 5 a 10 días hábiles en reflejarse. Fuera de ese plazo, el plan anual no es reembolsable ni de forma proporcional.',
          'Sesión de orientación: cualquier cuenta, incluido el plan Free, puede agendar sin costo una sesión por videollamada con nuestro equipo para configurar su bot y resolver dudas de planes. Es una sesión por negocio; si necesitas otra, solicítala desde Ayuda en tu panel o desde el formulario de contacto. Nuestro equipo nunca te pedirá contraseñas, códigos de verificación ni datos de tarjeta.',
          'Facturas (CFDI): si necesitas factura, escríbenos a servicios@renbotia.com dentro del mes de tu pago con tu RFC, razón social, régimen fiscal, código postal y uso del CFDI (o tu constancia de situación fiscal), y te la enviamos por correo. Los pagos sin solicitud de factura se incluyen en la factura global al público en general.',
          'Conexión con WhatsApp y costos de Meta: para operar tu bot en WhatsApp conectas tu propia cuenta de WhatsApp Business a través de Meta, usando un número de teléfono dedicado a tu negocio. Las conversaciones de WhatsApp las cobra Meta directamente a tu cuenta, conforme a sus tarifas vigentes (que incluyen un volumen mensual gratuito). Ese costo es independiente de tu plan RenBotIA, no lo cobra ni lo determina RenBotIA, y corresponde a tu relación con Meta.',
        ],
      },
      {
        h: '4. Uso aceptable',
        p: ['No puedes usar RenBotIA para:'],
        ul: [
          'Actividades ilícitas, fraudulentas o engañosas.',
          'Envío de mensajes masivos no solicitados (spam) o comunicaciones sin el consentimiento de las personas destinatarias.',
          'Recabar datos personales sin fundamento legal, o violar la privacidad de terceros.',
        ],
        p2: [
          'Eres responsable del contenido con el que entrenas tu bot —incluidos los archivos, documentos e imágenes que subas— y de cumplir las políticas de WhatsApp/Meta y las leyes aplicables, incluida la obtención del consentimiento de las personas que contactes. No debes subir material ilícito, ofensivo, obsceno o ajeno a tu negocio; RenBotIA no revisa previamente cada archivo y el bot ignora el contenido que no corresponda al negocio.',
        ],
      },
      {
        h: '5. Contenido generado por IA',
        p: [
          'Las respuestas del bot se generan de forma automática mediante inteligencia artificial y pueden contener imprecisiones. Debes supervisarlas y no depender de ellas para decisiones críticas (por ejemplo, legales, médicas o financieras). RenBotIA no es responsable por las respuestas que tu bot proporcione a tus clientes ni por las decisiones que se tomen con base en ellas.',
        ],
      },
      {
        h: '6. Disponibilidad del servicio',
        p: [
          'El servicio se ofrece “tal cual” y “según disponibilidad”. Procuramos una alta disponibilidad, pero no garantizamos que sea ininterrumpido o libre de errores, especialmente durante esta etapa temprana del producto.',
        ],
      },
      {
        h: '7. Propiedad intelectual',
        p: [
          'El software, la marca y los elementos de RenBotIA son de nuestra propiedad. El contenido que tú cargas (FAQs, textos, imágenes) es tuyo; nos otorgas una licencia limitada para procesarlo con el único fin de operar el servicio para ti.',
        ],
      },
      {
        h: '8. Limitación de responsabilidad',
        p: [
          'En la máxima medida que permita la ley, RenBotIA no será responsable por daños indirectos, incidentales o pérdida de ganancias. Nuestra responsabilidad total frente a ti se limita al monto que hayas pagado por el servicio en los tres meses previos al evento que originó la reclamación.',
        ],
      },
      {
        h: '9. Terminación',
        p: [
          'Puedes dejar de usar el servicio y cancelar tu plan en cualquier momento. También puedes eliminar tu cuenta y todos tus datos de forma permanente desde Perfil → “Eliminar cuenta” (ver el Aviso de Privacidad y renbotia.com/eliminar-datos). Podemos suspender o cancelar cuentas que incumplan estos términos.',
        ],
      },
      {
        h: '10. Cambios a los términos',
        p: [
          'Podemos actualizar estos términos. La versión vigente se publicará en renbotia.com/terminos. El uso continuado del servicio implica la aceptación de los cambios.',
        ],
      },
      {
        h: '11. Ley aplicable y jurisdicción',
        p: [
          'Estos términos se rigen por las leyes de los Estados Unidos Mexicanos. Para cualquier controversia, las partes se someten a los tribunales competentes de la ciudad de Durango, Durango, renunciando a cualquier otro fuero.',
        ],
      },
      {
        h: '12. Contacto',
        p: ['Para dudas sobre estos términos, escríbenos a servicios@renbotia.com.'],
      },
    ],
  },

  'eliminar-datos': {
    slug: 'eliminar-datos',
    title: 'Eliminación de datos',
    updated: '12 de septiembre de 2026',
    description:
      'Cómo eliminar tu cuenta de RenBotIA y todos tus datos, incluidos los asociados a tu conexión con Facebook o WhatsApp (Meta).',
    intro:
      'En RenBotIA puedes eliminar tu cuenta y todos los datos asociados en cualquier momento. Aquí te explicamos cómo, incluyendo los datos vinculados a tu conexión con Facebook o WhatsApp (Meta).',
    sections: [
      {
        h: 'Opción 1: elimínala desde tu panel (recomendado)',
        p: ['Es la forma más rápida y borra todo de inmediato:'],
        ul: [
          'Inicia sesión en renbotia.com.',
          'Entra a Perfil desde el menú de tu cuenta.',
          'Baja hasta “Eliminar cuenta” y sigue las instrucciones para confirmar.',
        ],
        p2: [
          'La eliminación es permanente. Borramos tu usuario, tu negocio, la configuración y el entrenamiento del bot, el historial de conversaciones, los registros de gestión, tu facturación (incluida la tarjeta guardada en nuestro proveedor de pagos) y la conexión con WhatsApp.',
        ],
      },
      {
        h: 'Opción 2: solicítala por correo',
        p: [
          'Si no puedes acceder a tu cuenta, escríbenos a servicios@renbotia.com desde el correo con el que te registraste, con el asunto “Eliminar mis datos”. Verificaremos tu identidad y eliminaremos tus datos en un plazo máximo de 30 días.',
        ],
      },
      {
        h: 'Datos de tu conexión con Facebook / WhatsApp',
        p: [
          'Si conectaste tu cuenta mediante Facebook o WhatsApp (Meta), al eliminar tu cuenta también removemos el vínculo y la información de esa conexión que guardamos (los identificadores de tu cuenta de WhatsApp Business y de tu número, el identificador y token de acceso de tu Página de Facebook conectada a Messenger, y el identificador de tu cuenta de Instagram conectada con el token de su Página). También puedes desconectar tu Página o tu cuenta de Instagram en cualquier momento desde Conexiones. Los datos que Meta conserva por su cuenta se rigen por las políticas de Meta y puedes gestionarlos desde la configuración de tu cuenta de Facebook.',
        ],
      },
      {
        h: 'Contacto',
        p: ['¿Dudas sobre la eliminación de tus datos? Escríbenos a servicios@renbotia.com.'],
      },
    ],
  },
};

export function getLegal(slug) {
  return LEGAL[slug];
}
