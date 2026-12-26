-- Descripción pública de cada tratamiento (vitrina de la web).
-- Idempotente: solo rellena textos vacíos para no pisar ediciones del panel.

ALTER TABLE treatments
  ADD COLUMN IF NOT EXISTS description TEXT;

UPDATE treatments SET description = $d$El punto de partida para transformar tu mirada. Incluye un estudio de visajismo y una epilación precisa con hilo o pinza. Si es tu primera visita en la plataforma, reservamos Perfilado primera vez; si ya constas en el estudio, te asignamos mantenimiento automáticamente.$d$
WHERE id = 'brow-design-primera' AND (description IS NULL OR description = '');

UPDATE treatments SET description = $d$Mantenimiento del diseño de cejas para clientas que ya se han realizado el perfilado en el estudio. Incluye visajismo y epilación precisa con hilo o pinza.$d$
WHERE id = 'brow-design-seguimiento' AND (description IS NULL OR description = '');

UPDATE treatments SET description = $d$Ven con una amiga y reservad el mismo hueco. Dos perfilados consecutivos de 30 minutos cada una, una hora en total. El precio se calcula según el historial de cada una (primera vez o mantenimiento).$d$
WHERE id = 'perfilado-conjunto' AND (description IS NULL OR description = '');

UPDATE treatments SET description = $d$Ideal para aportar densidad, rellenar visualmente espacios sombreados y dar color. Combinamos el estudio de visajismo y el perfilado con un tinte personalizado que resalta e intensifica la mirada de forma inmediata.$d$
WHERE id = 'brow-define' AND (description IS NULL OR description = '');

UPDATE treatments SET description = $d$El tratamiento estrella para disciplinar, peinar y dar volumen a las cejas rebeldes o finas. Diseñamos y fijamos la dirección del vello para conseguir un efecto óptico de ceja más poblada, limpia y definida.$d$
WHERE id = 'brow-lami' AND (description IS NULL OR description = '');

UPDATE treatments SET description = $d$La transformación absoluta para tus cejas. Un tratamiento integral que combina el moldeado del laminado, la precisión del diseño y la intensidad del tinte. Perfecto para un efecto de ceja densa, peinada y definida de larga duración.$d$
WHERE id = 'brow-lami-define' AND (description IS NULL OR description = '');

UPDATE treatments SET description = $d$Diseño y definición con coloración natural. La henna tiñe tanto el vello como la piel subyacente, creando un efecto sombreado tipo maquillaje ideal para rellenar huecos y dar una definición impecable.$d$
WHERE id = 'brow-henna' AND (description IS NULL OR description = '');

UPDATE treatments SET description = $d$Tratamiento regenerador avanzado para cejas despobladas o debilitadas. Mediante la tecnología Dermapen, estimulamos el folículo piloso y favorecemos el crecimiento del vello desde la raíz, devolviendo la densidad perdida.$d$
WHERE id = 'brow-restored' AND (description IS NULL OR description = '');

UPDATE treatments SET description = $d$Diseño de cejas semipermanente con una técnica avanzada de efecto polvo o pixelado. Logramos un sombreado suave, difuminado y elegante que aporta una definición perfecta y natural durante meses, olvidándote de maquillarlas a diario.$d$
WHERE id = 'micropigmentacion-soft-pixel' AND (description IS NULL OR description = '');

UPDATE treatments SET description = $d$El tratamiento definitivo para elevar y curvar tus pestañas naturales desde la raíz. Añadimos un toque de color para intensificar la mirada, logrando un efecto de pestañas visiblemente más largas, oscuras y definidas. Además, incluye una sesión de hidratación profunda que nutre y protege el pelo, garantizando un resultado radiante, sano y de larga duración.$d$
WHERE id = 'lash-lift-korean' AND (description IS NULL OR description = '');

UPDATE treatments SET description = $d$Un reinicio completo para tu piel basado en los exigentes estándares de la cosmética coreana. Una limpieza profunda y respetuosa que elimina impurezas, equilibra y aporta una luminosidad inmediata, dejando el rostro radiante y oxigenado.$d$
WHERE id = 'skin-reset' AND (description IS NULL OR description = '');

UPDATE treatments SET description = $d$Tratamiento de inducción de colágeno para renovar la piel desde el interior. Atenúa líneas de expresión, minimiza poros y mejora la textura general del rostro mediante microcanales que potencian la absorción de principios activos avanzados.$d$
WHERE id = 'skin-boost' AND (description IS NULL OR description = '');

UPDATE treatments SET description = $d$Eliminación del vello de forma rápida y eficaz mediante técnicas de alta precisión para un acabado suave y limpio.$d$
WHERE id = 'labio-superior' AND (description IS NULL OR description = '');

UPDATE treatments SET description = $d$Diseño y limpieza del vello facial no deseado, adaptándonos a las necesidades de tu piel para garantizar un resultado terso y libre de irritaciones.$d$
WHERE id = 'depilacion-facial' AND (description IS NULL OR description = '');

UPDATE treatments SET description = $d$Añade un toque de brillo único y seguro a tu sonrisa. Aplicamos cristales Swarovski auténticos mediante una técnica de adhesión dental profesional, totalmente indolora y respetuosa con tu esmalte. Valorar según diseño.$d$
WHERE id = 'smile-gem' AND (description IS NULL OR description = '');
