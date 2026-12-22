CACTUS MODA 5.6 — GESTIÓN LOCAL
Actualización de la versión 5.4. Conserva los códigos de prendas, el inventario, ventas, clientas, pagos, estantes y la clave de almacenamiento cactus_v1.

ACTUALIZACIÓN EN GITHUB PAGES
1. En la app anterior, entra en Respaldo y descarga el JSON antes de actualizar.
2. Descomprime este ZIP. En tu mismo repositorio de GitHub, sube los archivos de su interior, reemplazando los de la versión anterior. Mantén index.html y los demás archivos en la misma carpeta donde ya funciona GitHub Pages.
3. Confirma el commit y espera la publicación de Pages. Conserva la misma URL exacta (origen y ruta). Abre la app conectada y vuelve a abrirla para actualizar la caché PWA. No borres los datos del sitio ni desinstales la app.
4. Revisa que las ventas y los fardos sigan presentes. No restaures el JSON si tus datos continúan en el dispositivo; úsalo solo si necesitas recuperar registros.

FICHAS DE PRENDAS
Escanear / vender → Consultar prenda → escanea o escribe el mismo código original.
Registra nombre, talla, precio sugerido, color, descripción y foto. El modo Registrar venta conserva los campos anteriores y precarga el precio sugerido. Las prendas vendidas se pueden consultar y editar sin volver a venderlas.
Las fotos se comprimen y guardan en IndexedDB; los datos de la prenda se guardan en el almacenamiento del navegador. Respaldo exporta un JSON con fichas y fotos. Los respaldos 4.9 también se pueden restaurar. Usa el respaldo de 5.2 para guardar las fotos, bolsas manuales y el directorio de clientas manuales.

SHALOM
Acumular: clienta sigue comprando.
Envío pendiente: falta consultar o confirmar el envío.
Cliente con datos: la clienta solicitó su envío y confirmó datos completos.
Enviado: pedido cerrado, con fecha y registro de envío.
Al guardar los datos, marca la casilla de confirmación de solicitud si corresponde. Se pueden editar los estados del pedido actual desde Shalom y filtrar por estado.
Selecciona una o varias clientas con datos y pulsa Imprimir selección. La vista previa no cambia el estado. Al pulsar Imprimir / guardar PDF se solicita la impresión y se registra automáticamente Enviado, sin confirmación adicional (aunque se cancele el cuadro de impresión). Para WhatsApp, pulsa Preparar PDF y JPG y después Compartir PDF / WhatsApp o Compartir JPG / WhatsApp. Cuando el selector nativo confirma la transferencia de archivos, se registra automáticamente el envío. Si el selector informa cancelación, el pedido queda pendiente. Solo preparar o descargar archivos no registra el envío. Si el dispositivo no admite compartir archivos, descarga y adjunta los archivos en WhatsApp; pulsa Ya compartí todas las etiquetas — marcar Enviado al terminar.
Los envíos ya cerrados pueden reimprimir o compartir su última etiqueta sin modificar el historial. La app no puede comprobar la impresión física, la recepción real del paquete ni el envío o entrega de mensajes de WhatsApp. El método de impresión registra la solicitud, no su resultado.

IMPORTANTE
Los datos son locales, no se sincronizan entre dispositivos. Exporta respaldos frecuentes; no borres datos del navegador. El escáner necesita HTTPS y soporte del navegador para Code 39, o puedes usar el código manual/lector Bluetooth. La cámara y la galería requieren permisos del navegador. No se requiere Firebase. Los archivos envios.html y solicitudes.js conservan la desactivación del formulario anterior. No subas copias de seguridad ni fotos de las clientas al repositorio.

NUEVO EN 5.1 — ALMACÉN / FARDOS ANTIGUOS
1. En Estantes, toca Agregar bolsa manualmente (también dentro de cada estante).
2. Selecciona o escribe el nombre de la clienta, tipo de fardo, referencia opcional, cantidad total de prendas, cantidad de bolsas, estante y estado.
3. Guarda. Las bolsas manuales se distinguen por su etiqueta dorada. Puedes buscar por nombre o fardo, filtrar fardos antiguos, editar cantidades, moverlas a otro estante o eliminarlas si están pendientes.
4. Las bolsas están en manualBags51, separado de ventas, inventario, caja, pagos y ganancias; no crees ventas duplicadas para prendas que ya estén registradas. Selecciona una clienta guardada o ingresa un nombre nuevo. La app reutiliza los nombres sin duplicarlos por mayúsculas ni espacios al inicio o final.
5. Shalom suma las prendas manuales y las ventas pendientes. La etiqueta PDF/impresa y JPG muestra únicamente la cantidad total de prendas. La cantidad de bolsas se conserva en el almacén y, para tu control interno, en la ficha de Shalom.
6. Si la clienta está lista para enviar, completa sus datos en Shalom y selecciona Cliente con datos. Al solicitar la impresión o compartir las etiquetas según el flujo de 5.5, todos los registros pendientes de ese envío pasan a Enviado y se liberan los estantes. La reimpresión conserva la cantidad del último despacho.
7. Las bolsas pendientes impiden eliminar su estante. Los respaldos JSON incluyen todos los registros manuales y el directorio; los respaldos anteriores 5.0 y 5.1 siguen siendo compatibles.

NUEVO EN 5.2 — CLIENTAS E HISTORIAL
8. Al guardar una bolsa manual, el nombre se conserva en el directorio de clientas y puede seleccionarse en futuras bolsas o ventas por código. No es necesario contar con datos de envío para guardar el nombre. Los perfiles de Shalom existentes se reutilizan; no se borran sus datos al registrar una bolsa.
9. En Clientas puedes consultar compras y fardos manuales, incluyendo cantidad, estado y fecha de envío. En Rankings se muestran las clientas con fardos manuales sin compras registradas este mes en una lista aparte; no se les asignan compras, ventas ni ingresos ficticios. Las clientas que sí compraron este mes continúan en el ranking normal.
10. En Envíos, el resumen mensual y el historial incluyen las prendas de fardos manuales y las ventas normales. Si se imprimen juntas para una misma clienta, se registran como un solo envío.
11. El pedido pasa a Enviado al registrar un despacho según el flujo vigente de 5.5. La app conserva el historial y libera las prendas del estante. Reimprimir no vuelve a cerrar ni duplica el envío.
12. El navegador conserva los nombres de bolsas manuales de 5.1. No se cambia la clave de almacenamiento cactus_v1 ni la ubicación de fotos IndexedDB. Descarga un respaldo antes de actualizar.

NUEVO EN 5.3 — ETIQUETAS SHALOM
La cantidad real de prendas aparece en un recuadro independiente, con texto oscuro y sin depender de fondos de impresión. Suma ventas por código y prendas de fardos manuales pendientes; en reimpresiones conserva el total del último envío. Se corrige la selección múltiple. PDF, vista previa e impresión usan el mismo recuadro; JPG muestra la misma cantidad. No se altera la estructura de la base de datos.

NUEVO EN 5.4 — WHATSAPP SHALOM Y DETALLE DE COMPRA
1. En Shalom, las opciones de WhatsApp se actualizaron nuevamente en 5.5. Consulta las instrucciones de SHALOM de este archivo. Reimpresiones y etiquetas de códigos no generan nuevos envíos.
2. En Clientas → selecciona la clienta → Generar detalle de compra o Ver comprobante de esta compra. Selecciona todas las ventas, solo las pendientes o prendas individuales. El detalle contiene logo, nombre, fecha, códigos, datos de ficha (nombre y talla cuando existen), fechas de venta, cantidad, precios, total pagado y saldo. Se regenera con los datos actuales de las ventas. Los fardos manuales no se incluyen porque no son registros de venta con precio.
3. Verifica el número de WhatsApp y pulsa Enviar detalle por WhatsApp para compartir el texto en su chat. Para compartir la boleta con diseño y logo, pulsa Preparar PDF y JPG → Compartir PDF / WhatsApp o Compartir JPG / WhatsApp y elige el chat correcto. Si compartir archivos no está disponible, descárgalos y adjúntalos manualmente. También puedes imprimir el comprobante. Es un documento interno, no una boleta electrónica SUNAT. No cambia el estado de envío, pagos ni ventas.


NUEVO EN 5.5 — REGISTRO AUTOMÁTICO DE ENVÍOS
- Se elimina la confirmación adicional al pulsar Imprimir / guardar PDF. La solicitud de impresión registra el envío seleccionado; una PWA no sabe si el trabajo se imprimió o se canceló.
- Preparar PDF y JPG genera un PDF A4 real con todas las hojas y JPG de las mismas etiquetas; conserva logo, datos y cantidad de prendas. Compartir PDF / WhatsApp y Compartir JPG / WhatsApp cierran automáticamente los pedidos cuando el sistema acepta los archivos. Si el dispositivo no tiene esa capacidad, se ofrecen las descargas y una confirmación manual.
- El estado, fecha e identificador del envío se guardan en cactus_v1, incluida la selección de varias clientas, ventas por código y fardos antiguos. Ver la vista previa, preparar archivos, descargar un archivo sin compartir, imprimir códigos de prendas y compartir comprobantes internos no cambian el estado.
- Conserva la URL de tu instalación y haz un respaldo antes de actualizar; la caché de la PWA se renueva con 5.5.


NUEVO EN 5.6 — ETIQUETAS Y ESCANEO DE PRENDAS
- Las nuevas etiquetas (incluidas reimpresiones) usan Code 128 B/C con checksum módulo 103.
- No cambian los identificadores CM, ni ventas, fichas, clientas, estantes o envíos.
- El escáner de cámara admite Code 128 y Code 39 antiguos si el dispositivo ofrece ambos formatos.
  Exige tres lecturas consecutivas del mismo código existente; rechaza etiquetas desconocidas o múltiples.
  Solicita enfoque continuo cuando la cámara lo permite. Entrada manual y lector Bluetooth siguen disponibles.
- Las etiquetas tienen zonas blancas de 10 módulos por lado y ancho calculado para al menos 0,33 mm por módulo.
  Si la medida elegida es insuficiente, se amplía automáticamente (máximo 100 mm).
- Usa papel A4, tamaño real 100 %, sin ajuste automático a la página; prueba una hoja antes de imprimir en cantidad.
- Antes de actualizar GitHub, exporta un respaldo. Sustituye los archivos en la misma ubicación y conserva la misma URL.
  No borres datos del sitio ni desinstales la aplicación. Abre con conexión y vuelve a cargar para renovar la caché 5.6.
