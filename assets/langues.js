// ---------- iZRI : site in three languages (English · Français · العربية) ----------
// The pages are written in English. This file replaces each English text by its French or Arabic
// version when another language is chosen. To translate a new text, add a line here:
//   'English text exactly as on the page': ['Texte français', 'النص العربي'],
// Books, reviews written by people and brand names are not translated.

const LANGUES = { en: 'EN', fr: 'FR', ar: 'ع' };

const TRAD = {
  // ----- shared: navigation, windows, footer -----
  '← All windows': ['← Toutes les fenêtres', '→ كل النوافذ'],
  'The iZRI Group': ['Le groupe iZRI', 'مجموعة iZRI'],
  'Other <em>windows</em>': ['Les autres <em>fenêtres</em>', 'النوافذ <em>الأخرى</em>'],
  'Discover': ['Découvrir', 'اكتشف'],
  'Enter the shop': ['Entrer dans la boutique', 'ادخل المتجر'],
  'Enter the library': ['Entrer dans la bibliothèque', 'ادخل المكتبة'],
  'Natural Treasures of the Land': ['Les trésors naturels de la terre', 'كنوز الأرض الطبيعية'],
  'iZRI saffron of Taznakht, hand-picked at dawn. Atlas roses soon.': ['Le safran iZRI de Taznakht, cueilli à la main à l’aube. Bientôt les roses de l’Atlas.', 'زعفران iZRI من تازناخت، يُقطف باليد عند الفجر. وقريباً ورود الأطلس.'],
  'Books · Stories of Tamazirt': ['Livres · Récits de Tamazirt', 'كتب · حكايات تمازيرت'],
  'The books of Youssef Jehbali, to read page by page.': ['Les livres de Youssef Jehbali, à lire page après page.', 'كتب يوسف جهبالي، تُقرأ صفحةً بعد صفحة.'],
  'Visual Art & Photography': ['Art visuel et photographie', 'الفن البصري والتصوير'],
  'The soul of Amazigh culture through the lens.': ['L’âme de la culture amazighe à travers l’objectif.', 'روح الثقافة الأمازيغية من خلال العدسة.'],
  'Handmade Heritage': ['Patrimoine fait main', 'تراث مصنوع باليد'],
  'Taznakht carpets and crafts handed down through generations.': ['Tapis de Taznakht et savoir-faire transmis de génération en génération.', 'زرابي تازناخت وحِرف متوارثة جيلاً بعد جيل.'],
  'Dialogue & Connection': ['Dialogue et lien', 'حوار وتواصل'],
  'A gathering space for those who share our vision.': ['Un lieu de rencontre pour celles et ceux qui partagent notre vision.', 'فضاء يجمع كل من يشاركنا رؤيتنا.'],
  '"From the gaze of our ancestors to the vision of tomorrow — we carry the light of Tamazight across generations."': ['« Du regard de nos ancêtres à la vision de demain, nous portons la lumière de la Tamazight à travers les générations. »', '«من نظرة أجدادنا إلى رؤية الغد، نحمل نور تامازيغت عبر الأجيال.»'],
  'About': ['À propos', 'من نحن'],
  '© 2026 iZRI Cultural Group. All rights reserved.': ['© 2026 Groupe culturel iZRI. Tous droits réservés.', '© 2026 مجموعة iZRI الثقافية. جميع الحقوق محفوظة.'],
  'Rooted in South-East Morocco • Amazigh Heritage': ['Enraciné dans le Sud-Est marocain • Patrimoine amazigh', 'متجذّرة في الجنوب الشرقي للمغرب • تراث أمازيغي'],
  'Atlas Mountains landscape': ['Paysage des montagnes de l’Atlas', 'منظر جبال الأطلس'],
  'Atlas landscape': ['Paysage de l’Atlas', 'منظر من الأطلس'],

  // ----- home -----
  'iZRI — Where Vision Meets Heritage': ['iZRI — Là où la vision rencontre le patrimoine', 'iZRI — حيث تلتقي الرؤية بالتراث'],
  'iZRI is a cultural and creative collective rooted in the South-East of Morocco, dedicated to preserving, reinterpreting, and modernizing Amazigh heritage.': ['iZRI est un collectif culturel et créatif enraciné dans le Sud-Est du Maroc, qui préserve, réinterprète et modernise le patrimoine amazigh.', 'iZRI مجموعة ثقافية وإبداعية متجذّرة في الجنوب الشرقي للمغرب، تعمل على صون التراث الأمازيغي وإعادة قراءته وتجديده.'],
  'Through books, art, land, craftsmanship, and community, iZRI explores culture as a living vision, a gaze connecting memory, identity, and contemporary expression.': ['Par les livres, l’art, la terre, l’artisanat et la communauté, iZRI explore la culture comme une vision vivante : un regard qui relie la mémoire, l’identité et l’expression d’aujourd’hui.', 'من خلال الكتب والفن والأرض والحِرف والجماعة، تستكشف iZRI الثقافة بوصفها رؤية حيّة: نظرة تصل الذاكرة بالهوية وبالتعبير المعاصر.'],
  'Our Story': ['Notre histoire', 'حكايتنا'],
  'The Meaning of <em>iZRI</em>': ['Le sens d’<em>iZRI</em>', 'معنى <em>iZRI</em>'],
  'In Tamazight, the ancient language of our ancestors, iZRI means "vision" — the gaze that sees beyond the surface, into the soul of things.': ['En tamazight, la langue ancienne de nos ancêtres, iZRI signifie « vision » : le regard qui voit au-delà de la surface, jusqu’à l’âme des choses.', 'في تامازيغت، لغة أجدادنا العريقة، تعني iZRI «الرؤية»: النظرة التي تتجاوز السطح إلى روح الأشياء.'],
  'Born from the rugged beauty of South-East Morocco, iZRI is a living ecosystem of art, craftsmanship, and community. We honor the wisdom of our Amazigh heritage while weaving it into contemporary expressions that speak to the world.': ['Née de la beauté rude du Sud-Est marocain, iZRI est un écosystème vivant d’art, d’artisanat et de communauté. Nous honorons la sagesse de notre héritage amazigh en la tissant dans des expressions contemporaines qui parlent au monde.', 'وُلدت iZRI من جمال الجنوب الشرقي المغربي القاسي، وهي منظومة حيّة من الفن والحِرف والجماعة. نُكرّم حكمة تراثنا الأمازيغي وننسجها في تعبيرات معاصرة تخاطب العالم.'],
  "Through books, visual art, natural treasures of the land, ancestral crafts, and meaningful dialogue, we create bridges between past and future — preserving what matters while embracing what's possible.": ['Par les livres, l’art visuel, les trésors naturels de la terre, l’artisanat ancestral et un dialogue sincère, nous bâtissons des ponts entre passé et avenir : préserver ce qui compte tout en accueillant ce qui est possible.', 'بالكتب والفن البصري وكنوز الأرض الطبيعية والحِرف الموروثة والحوار الصادق، نبني جسوراً بين الماضي والمستقبل: نحفظ ما يهمّ ونرحّب بما هو ممكن.'],
  'Books': ['Livres', 'الكتب'],
  'Written memory': ['La mémoire écrite', 'الذاكرة المكتوبة'],
  'Art': ['Art', 'الفن'],
  'Visual storytelling': ['Le récit en images', 'الحكي بالصورة'],
  'Land': ['Terre', 'الأرض'],
  'Natural treasures': ['Les trésors naturels', 'الكنوز الطبيعية'],
  'Craft': ['Artisanat', 'الحِرفة'],
  'Ancestral wisdom': ['La sagesse ancestrale', 'حكمة الأجداد'],
  'Community': ['Communauté', 'الجماعة'],
  'Shared vision': ['Une vision partagée', 'رؤية مشتركة'],
  'The Windows of <em>iZRI</em>': ['Les fenêtres d’<em>iZRI</em>', 'نوافذ <em>iZRI</em>'],
  'News': ['Nouveautés', 'الجديد'],
  'Follow <em>@izri_grp</em>': ['Suivez <em>@izri_grp</em>', 'تابعوا <em>@izri_grp</em>'],
  'For all the news of the iZRI group — new books, products and events — visit our Instagram page.': ['Pour toutes les nouveautés du groupe iZRI (nouveaux livres, produits et événements), rendez-vous sur notre page Instagram.', 'لمتابعة كل جديد مجموعة iZRI، من كتب ومنتجات وفعاليات، زوروا صفحتنا على إنستغرام.'],
  'Visit @izri_grp': ['Visiter @izri_grp', 'زيارة @izri_grp'],

  // ----- order form (Akal) -----
  'Order the <em>saffron</em>': ['Commander le <em>safran</em>', 'اطلب <em>الزعفران</em>'],
  'Product': ['Produit', 'المنتج'],
  'Quantity': ['Quantité', 'الكمية'],
  'Instagram': ['Instagram', 'إنستغرام'],
  'Phone / WhatsApp': ['Téléphone / WhatsApp', 'الهاتف / واتساب'],
  'Message': ['Message', 'رسالة'],
  'Send my order': ['Envoyer ma commande', 'أرسل طلبي'],
  'We answer every order by message on Instagram.': ['Nous répondons à chaque commande par message sur Instagram.', 'نردّ على كل طلب برسالة على إنستغرام.'],
  'Or write to us directly': ['Ou écrivez-nous directement', 'أو راسلونا مباشرة'],
  'Thank you! We have received your order.': ['Merci ! Nous avons bien reçu votre commande.', 'شكراً لك! لقد استلمنا طلبك.'],
  'To confirm it faster, send us a little message on Instagram.': ['Pour la confirmer plus vite, envoyez-nous un petit message sur Instagram.', 'لتأكيده بسرعة، أرسل لنا رسالة قصيرة على إنستغرام.'],
  'Close': ['Fermer', 'إغلاق'],
  'Country': ['Pays', 'البلد'],
  'Delivery address': ['Adresse de livraison', 'عنوان التوصيل'],
  'Start typing…': ['Commencez à écrire…', 'ابدأ الكتابة…'],
  'Street, number, district…': ['Rue, numéro, quartier…', 'الشارع، الرقم، الحي…'],
  'Check my order': ['Vérifier ma commande', 'راجع طلبي'],
  'Here is your order. Please check it before confirming.': ['Voici votre commande. Vérifiez-la avant de confirmer.', 'هذا طلبك. يرجى مراجعته قبل التأكيد.'],
  'Edit': ['Modifier', 'تعديل'],
  'Confirm my order': ['Confirmer ma commande', 'أكّد طلبي'],
  'City list: GeoNames (CC BY 4.0)': ['Liste des villes : GeoNames (CC BY 4.0)', 'قائمة المدن: GeoNames (CC BY 4.0)'],
  'Order on the site': ['Commander sur le site', 'اطلب عبر الموقع'],
  'Order on Instagram': ['Commander sur Instagram', 'اطلب عبر إنستغرام'],
  'Give us a phone number or your Instagram, so we can confirm your order.': ['Donnez-nous un numéro de téléphone ou votre Instagram, pour que nous puissions confirmer votre commande.', 'اترك لنا رقم هاتفك أو حسابك على إنستغرام لنؤكد طلبك.'],
  'You pay nothing now: we contact you to confirm the price and delivery.': ['Vous ne payez rien maintenant : nous vous contactons pour confirmer le prix et la livraison.', 'لا تدفع شيئاً الآن: سنتواصل معك لتأكيد السعر والتوصيل.'],
  'We will contact you very soon to confirm the price and delivery.': ['Nous vous contactons très vite pour confirmer le prix et la livraison.', 'سنتواصل معك قريباً جداً لتأكيد السعر والتوصيل.'],
  'Your request': ['Votre demande', 'طلبك'],
  'Tell us what you would like…': ['Dites-nous ce que vous souhaitez…', 'أخبرنا بما تريد…'],
  'Please enter a valid phone number (digits only, e.g. +212 6 12 34 56 78).': ['Merci d’entrer un numéro de téléphone valide (chiffres uniquement, ex. +212 6 12 34 56 78).', 'يرجى إدخال رقم هاتف صحيح (أرقام فقط، مثال: 78 56 34 12 6 212+).'],
  'Please enter a valid Instagram account (letters, numbers, . and _).': ['Merci d’entrer un compte Instagram valide (lettres, chiffres, . et _).', 'يرجى إدخال حساب إنستغرام صحيح (حروف وأرقام و . و _).'],
  'Please tell us what you would like.': ['Merci de nous dire ce que vous souhaitez.', 'يرجى إخبارنا بما تريد.'],
  'Please give a phone number or your Instagram.': ['Merci d’indiquer un numéro de téléphone ou votre Instagram.', 'يرجى ترك رقم هاتف أو حسابك على إنستغرام.'],
  'Continue on Instagram': ['Continuer sur Instagram', 'المتابعة على إنستغرام'],
  'Other (see message)': ['Autre (voir le message)', 'أخرى (انظر الرسالة)'],
  'Preview: the form will send orders once the site is online (Netlify).': ['Aperçu : le formulaire enverra les commandes une fois le site en ligne (Netlify).', 'معاينة: سيُرسل النموذج الطلبات عندما يكون الموقع على الإنترنت (Netlify).'],

  // ----- reviews -----
  'Voices': ['Témoignages', 'أصوات'],
  'What they <em>say</em>': ['Ce qu’ils en <em>disent</em>', 'ماذا <em>يقولون</em>'],
  'What they say about <em>iZRI</em>': ['Ce qu’ils disent d’<em>iZRI</em>', 'ماذا يقولون عن <em>iZRI</em>'],
  'Your words matter to us. Share your experience with iZRI.': ['Votre avis compte pour nous. Partagez votre expérience avec iZRI.', 'رأيكم يهمّنا. شاركونا تجربتكم مع iZRI.'],
  'Leave a review': ['Laisser un avis', 'اترك رأيك'],
  'Your rating': ['Votre note', 'تقييمك'],
  'Name': ['Nom', 'الاسم'],
  'City': ['Ville', 'المدينة'],
  '(optional)': ['(facultatif)', '(اختياري)'],
  'Your review': ['Votre avis', 'رأيك'],
  'Email': ['E-mail', 'البريد الإلكتروني'],
  '(optional, never shown)': ['(facultatif, jamais affiché)', '(اختياري، لا يُعرض أبداً)'],
  'Send my review': ['Envoyer mon avis', 'أرسل رأيي'],
  'Reviews are read before they appear on the site.': ['Les avis sont lus avant d’apparaître sur le site.', 'نقرأ الآراء قبل نشرها على الموقع.'],
  'Sending…': ['Envoi…', 'جارٍ الإرسال…'],
  'Tanemmirt! Your voice is now part of the iZRI story.': ['Tanemmirt ! Votre voix fait désormais partie de l’histoire d’iZRI.', 'تانميرت! صوتك أصبح الآن جزءاً من حكاية iZRI.'],
  'Sorry, it did not work. Please try again, or write to us on Instagram.': ['Désolé, l’envoi n’a pas fonctionné. Réessayez, ou écrivez-nous sur Instagram.', 'عذراً، لم ينجح الإرسال. حاول مجدداً أو راسلنا على إنستغرام.'],
  'Preview: the form will send reviews once the site is online (Netlify).': ['Aperçu : le formulaire enverra les avis une fois le site en ligne (Netlify).', 'معاينة: سيُرسل النموذج الآراء عندما يكون الموقع على الإنترنت (Netlify).'],
  'Leave empty': ['Laisser vide', 'اتركه فارغاً'],

  // ----- iZRI.Idlissn -----
  'iZRI.Idlissn — Books': ['iZRI.Idlissn — Livres', 'iZRI.Idlissn — الكتب'],
  'iZRI.Idlissn — The Books of Tamazirt': ['iZRI.Idlissn — Les livres de Tamazirt', 'iZRI.Idlissn — كتب تمازيرت'],
  'ⴰⴷⵍⵉⵙ · Livres · Books': ['ⴰⴷⵍⵉⵙ · Adliss · Livres', 'ⴰⴷⵍⵉⵙ · أدليس · كتب'],
  'Stories born of the land, of memory, and of those who carry it. Read them page by page, on your phone or your computer.': ['Des récits nés de la terre, de la mémoire et de celles et ceux qui la portent. À lire page après page, sur téléphone ou sur ordinateur.', 'حكايات وُلدت من الأرض ومن الذاكرة ومن الذين يحملونها. اقرأها صفحةً بعد صفحة، على هاتفك أو حاسوبك.'],
  'Library': ['Bibliothèque', 'المكتبة'],
  'My Books': ['Mes livres', 'كتبي'],
  'Loading…': ['Chargement…', 'جارٍ التحميل…'],
  'No books yet.': ['Pas encore de livres.', 'لا توجد كتب بعد.'],
  'Could not load the book list (open the site through a web server, not by double-clicking the file).': ['Impossible de charger la liste des livres (ouvrez le site par un serveur web, pas en double-cliquant sur le fichier).', 'تعذّر تحميل قائمة الكتب (افتح الموقع عبر خادم ويب، لا بالنقر المزدوج على الملف).'],

  // ----- iZRI.Akal -----
  'iZRI.Akal — Saffron of Taznakht': ['iZRI.Akal — Safran de Taznakht', 'iZRI.Akal — زعفران تازناخت'],
  'iZRI.Akal · Maison du safran': ['iZRI.Akal · Maison du safran', 'iZRI.Akal · دار الزعفران'],
  'The Red Gold of Taznakht': ['L’or rouge de Taznakht', 'الذهب الأحمر لتازناخت'],
  'ⴰⴽⴰⵍ · Akal · The Land': ['ⴰⴽⴰⵍ · Akal · La Terre', 'ⴰⴽⴰⵍ · أكال · الأرض'],
  'iZRI saffron, picked by hand at dawn at the foot of Jbel Siroua, dried slowly and packed with care. A gift of our land, from our families to your table.': ['Le safran iZRI, cueilli à la main à l’aube au pied du Jbel Siroua, séché lentement et emballé avec soin. Un cadeau de notre terre, de nos familles à votre table.', 'زعفران iZRI، يُقطف باليد عند الفجر في سفح جبل سيروا، ويُجفَّف على مهل ويُعبّأ بعناية. هدية من أرضنا، من عائلاتنا إلى مائدتكم.'],
  'Discover the saffron': ['Découvrir le safran', 'اكتشف الزعفران'],
  'Order by message': ['Commander par message', 'اطلب برسالة'],
  'Taznakht': ['Taznakht', 'تازناخت'],
  'Jbel Siroua': ['Jbel Siroua', 'جبل سيروا'],
  'Crocus sativus': ['Crocus sativus', 'Crocus sativus'],
  'Picked at dawn': ['Cueilli à l’aube', 'قُطف عند الفجر'],
  'Amazigh heritage': ['Patrimoine amazigh', 'تراث أمازيغي'],
  'Red gold': ['Or rouge', 'الذهب الأحمر'],
  'Origin': ['Origine', 'الأصل'],
  'From the slopes of <em>Siroua</em>': ['Des pentes du <em>Siroua</em>', 'من سفوح <em>سيروا</em>'],
  'Between the High and the Anti-Atlas, around Taznakht, the soil is poor, the days are hot and the autumn nights are cold. This is exactly what the saffron crocus loves. For generations, Amazigh families have grown it here in small terraced plots, watered by hand and worked without machines.': ['Entre le Haut et l’Anti-Atlas, autour de Taznakht, la terre est pauvre, les journées sont chaudes et les nuits d’automne sont froides. C’est exactement ce qu’aime le crocus à safran. Depuis des générations, des familles amazighes le cultivent ici sur de petites terrasses, arrosées à la main et travaillées sans machines.', 'بين الأطلس الكبير والأطلس الصغير، حول تازناخت، التربة فقيرة والأيام حارّة وليالي الخريف باردة، وهذا بالضبط ما يحبّه نبات الزعفران. منذ أجيال تزرعه العائلات الأمازيغية هنا في مدرّجات صغيرة تُسقى باليد وتُخدم دون آلات.'],
  'Every autumn, for a few weeks only, the fields turn purple. The flowers open at dawn and must be picked the same morning, before the sun dries them. Each one holds just three red threads. It takes around one hundred and fifty flowers, and many patient hands, to make a single gram of good saffron.': ['Chaque automne, pendant quelques semaines seulement, les champs deviennent violets. Les fleurs s’ouvrent à l’aube et doivent être cueillies le matin même, avant que le soleil ne les sèche. Chacune ne porte que trois filaments rouges. Il faut environ cent cinquante fleurs, et beaucoup de mains patientes, pour obtenir un seul gramme de bon safran.', 'في كل خريف، ولبضعة أسابيع فقط، تكتسي الحقول باللون البنفسجي. تتفتّح الأزهار عند الفجر ويجب قطفها في الصباح نفسه قبل أن تجفّفها الشمس. ولا تحمل كل زهرة سوى ثلاثة خيوط حمراء. ويلزم نحو مئة وخمسين زهرة، وأيادٍ صبورة كثيرة، لصنع غرام واحد من الزعفران الجيّد.'],
  'red threads in each flower': ['filaments rouges par fleur', 'خيوط حمراء في كل زهرة'],
  'flowers for a single gram': ['fleurs pour un seul gramme', 'زهرة لغرام واحد'],
  'harvest a year, in autumn': ['récolte par an, en automne', 'حصاد واحد في السنة، في الخريف'],
  'picked and sorted by hand': ['cueilli et trié à la main', 'قطف وفرز باليد'],
  'The iZRI saffron': ['Le safran iZRI', 'زعفران iZRI'],
  'Safran de <em>Taznakht</em>': ['Safran de <em>Taznakht</em>', 'زعفران <em>تازناخت</em>'],
  'Pure stigmas, whole threads, deep red. Nothing added, nothing mixed.': ['Des stigmates purs, des filaments entiers, d’un rouge profond. Rien d’ajouté, rien de mélangé.', 'مياسم خالصة، خيوط كاملة، بلون أحمر عميق. لا إضافات ولا خلط.'],
  'Taznakht, Ouarzazate province, Morocco': ['Taznakht, province de Ouarzazate, Maroc', 'تازناخت، إقليم ورزازات، المغرب'],
  'Plant': ['Plante', 'النبتة'],
  'Crocus sativus, picked by hand': ['Crocus sativus, cueilli à la main', 'الزعفران (Crocus sativus)، يُقطف باليد'],
  'Form': ['Forme', 'الشكل'],
  'Whole threads (stigmas)': ['Filaments entiers (stigmates)', 'خيوط كاملة (مياسم)'],
  'Harvest': ['Récolte', 'الحصاد'],
  'Autumn, one picking each dawn': ['Automne, une cueillette chaque aube', 'الخريف، قطفة كل فجر'],
  'Brand': ['Marque', 'العلامة'],
  'Formats': ['Formats', 'الأحجام'],
  'On request': ['Sur demande', 'عند الطلب'],
  'Prices and availability on request: send us a message on Instagram.': ['Prix et disponibilité sur demande : envoyez-nous un message sur Instagram.', 'الأسعار والتوفّر عند الطلب: راسلونا على إنستغرام.'],
  'Order by message on Instagram': ['Commander par message sur Instagram', 'اطلب برسالة على إنستغرام'],
  '“Each thread is a dawn,<br>each gram a whole season of the land.”': ['« Chaque filament est une aube,<br>chaque gramme toute une saison de la terre. »', '«كل خيطٍ فجرٌ،<br>وكل غرام موسمٌ كامل من مواسم الأرض.»'],
  '— iZRI.Akal': ['— iZRI.Akal', '— iZRI.Akal'],
  'The work of the hands': ['Le travail des mains', 'عمل الأيادي'],
  'From flower to <em>saffron</em>': ['De la fleur au <em>safran</em>', 'من الزهرة إلى <em>خيوط الزعفران</em>'],
  'Planting': ['Plantation', 'الغرس'],
  'The bulbs go into the ground in summer and rest until the first cold nights.': ['Les bulbes sont mis en terre en été et se reposent jusqu’aux premières nuits froides.', 'تُغرس البصيلات في الصيف وتستريح حتى أولى الليالي الباردة.'],
  'Flowering': ['Floraison', 'الإزهار'],
  'In autumn the purple flowers open, a few each morning, for only a few weeks.': ['En automne, les fleurs violettes s’ouvrent, quelques-unes chaque matin, pendant quelques semaines seulement.', 'في الخريف تتفتّح الأزهار البنفسجية، بعضها كل صباح، لبضعة أسابيع فقط.'],
  'Picking at dawn': ['Cueillette à l’aube', 'القطف عند الفجر'],
  'The flowers are picked by hand, one by one, before the sun gets strong.': ['Les fleurs sont cueillies à la main, une à une, avant que le soleil ne devienne fort.', 'تُقطف الأزهار باليد، واحدة واحدة، قبل أن تشتدّ الشمس.'],
  'Separating': ['Émondage', 'الفصل'],
  'The same day, the three red stigmas are taken out of each flower, by hand.': ['Le jour même, les trois stigmates rouges sont retirés de chaque fleur, à la main.', 'في اليوم نفسه تُستخرج المياسم الحمراء الثلاثة من كل زهرة، باليد.'],
  'Drying': ['Séchage', 'التجفيف'],
  'The threads are dried slowly, away from the light, to keep their colour and scent.': ['Les filaments sèchent lentement, à l’abri de la lumière, pour garder leur couleur et leur parfum.', 'تُجفَّف الخيوط ببطء بعيداً عن الضوء لتحافظ على لونها ورائحتها.'],
  'Real saffron': ['Le vrai safran', 'الزعفران الحقيقي'],
  'How to recognise it': ['Comment le reconnaître', 'كيف تتعرّف عليه'],
  'Red threads, slightly flared at one end, with no yellow filler.': ['Des filaments rouges, légèrement évasés à un bout, sans parties jaunes ajoutées.', 'خيوط حمراء، متّسعة قليلاً عند طرفها، دون أجزاء صفراء مضافة.'],
  'In warm water, the thread stays red and slowly releases a golden-yellow colour.': ['Dans l’eau tiède, le filament reste rouge et libère lentement une couleur jaune doré.', 'في الماء الدافئ يبقى الخيط أحمر ويُطلق ببطء لوناً أصفر ذهبياً.'],
  'A scent of honey and dry hay, and a slightly bitter taste.': ['Un parfum de miel et de foin sec, et un goût légèrement amer.', 'رائحة العسل والتبن اليابس، ومذاق مُرّ قليلاً.'],
  'A very small pinch is enough: true saffron is strong.': ['Une toute petite pincée suffit : le vrai safran est puissant.', 'تكفي رشّة صغيرة جداً: فالزعفران الحقيقي قويّ.'],
  'In the kitchen': ['En cuisine', 'في المطبخ'],
  'How to use it': ['Comment l’utiliser', 'كيف تستعمله'],
  'Crush a few threads and let them steep 15–20 minutes in a spoonful of warm water or milk.': ['Écrasez quelques filaments et laissez-les infuser 15 à 20 minutes dans une cuillère d’eau ou de lait tiède.', 'اسحق بضعة خيوط واتركها تنقع 15 إلى 20 دقيقة في ملعقة ماء أو حليب دافئ.'],
  'Add the infusion, threads included, at the end of cooking.': ['Ajoutez l’infusion, filaments compris, en fin de cuisson.', 'أضف النقيع، مع الخيوط، في آخر الطهي.'],
  'Tagine, couscous, harira, rice, saffron tea, desserts and cakes.': ['Tajine, couscous, harira, riz, thé au safran, desserts et gâteaux.', 'الطاجين والكسكس والحريرة والأرز وشاي الزعفران والحلويات والكعك.'],
  'Store away from light and humidity, in a closed box.': ['Conservez-le à l’abri de la lumière et de l’humidité, dans une boîte fermée.', 'احفظه بعيداً عن الضوء والرطوبة في علبة مغلقة.'],
  'The film': ['Le film', 'الفيلم'],
  'From the field <em>to the jar</em>': ['Du champ <em>au bocal</em>', 'من الحقل <em>إلى العلبة</em>'],
  'Follow @izri.akal on Instagram': ['Suivre @izri.akal sur Instagram', 'تابعوا @izri.akal على إنستغرام'],
  'Coming soon': ['Bientôt', 'قريباً'],
  'Roses of the <em>Atlas</em>': ['Les roses de l’<em>Atlas</em>', 'ورود <em>الأطلس</em>'],
  'Rose water and dried rosebuds from the valleys of the Atlas will soon join the saffron in the iZRI.Akal window.': ['L’eau de rose et les boutons de rose séchés des vallées de l’Atlas rejoindront bientôt le safran dans la fenêtre iZRI.Akal.', 'سينضمّ قريباً ماء الورد وبراعم الورد المجفّفة من وديان الأطلس إلى الزعفران في نافذة iZRI.Akal.'],
  'An Amazigh woman picking saffron flowers beside a jar of iZRI saffron, mountains of Siroua at sunset': ['Une femme amazighe cueille des fleurs de safran près d’un pot de safran iZRI, montagnes du Siroua au coucher du soleil', 'امرأة أمازيغية تقطف أزهار الزعفران قرب علبة زعفران iZRI، وجبال سيروا عند الغروب'],
  'iZRI saffron threads': ['Filaments de safran iZRI', 'خيوط زعفران iZRI'],
  'Jar of iZRI saffron of Taznakht with crocus flowers': ['Pot de safran iZRI de Taznakht avec des fleurs de crocus', 'علبة زعفران iZRI من تازناخت مع أزهار الزعفران'],

  // ----- window pages -----
  'iZRI.Tiwllafin — iZRI': ['iZRI.Tiwllafin — iZRI', 'iZRI.Tiwllafin — iZRI'],
  'iZRI.Artisanat — iZRI': ['iZRI.Artisanat — iZRI', 'iZRI.Artisanat — iZRI'],
  'iZRI.Community — iZRI': ['iZRI.Community — iZRI', 'iZRI.Community — iZRI'],
  'A visual journey through the soul of Amazigh culture. Our lens captures the poetry of everyday life, the dignity of our elders, and the timeless beauty of our landscapes. Black and white compositions meet contemporary perspectives.': ['Un voyage visuel au cœur de l’âme amazighe. Notre objectif capte la poésie du quotidien, la dignité de nos aînés et la beauté intemporelle de nos paysages. Le noir et blanc y rencontre des regards contemporains.', 'رحلة بصرية في روح الثقافة الأمازيغية. تلتقط عدستنا شاعرية الحياة اليومية، وكرامة شيوخنا، والجمال الخالد لمناظرنا. تلتقي فيها صور الأبيض والأسود برؤى معاصرة.'],
  'Fine art photography collections': ['Collections de photographie d’art', 'مجموعات من التصوير الفني'],
  'Documentary series on Amazigh life': ['Séries documentaires sur la vie amazighe', 'سلاسل وثائقية عن الحياة الأمازيغية'],
  'Editorial and artistic collaborations': ['Collaborations éditoriales et artistiques', 'تعاونات تحريرية وفنية'],
  'Exhibition curation': ['Commissariat d’expositions', 'تنظيم المعارض'],
  'Every thread tells a story. From the iconic Taznakht carpets, where geometric symbols encode ancient wisdom, to curated vintage jackets that bridge generations — we celebrate craftsmanship as a living art form.': ['Chaque fil raconte une histoire. Des célèbres tapis de Taznakht, où les symboles géométriques gardent une sagesse ancienne, aux vestes vintage choisies qui relient les générations, nous célébrons l’artisanat comme un art vivant.', 'كل خيط يروي حكاية. من زرابي تازناخت الشهيرة، حيث تحفظ الرموز الهندسية حكمة قديمة، إلى السترات العتيقة المختارة التي تصل الأجيال، نحتفي بالحِرفة فنّاً حيّاً.'],
  'Authentic Taznakht carpets': ['Tapis authentiques de Taznakht', 'زرابي تازناخت الأصيلة'],
  'Curated vintage collection': ['Collection vintage sélectionnée', 'مجموعة عتيقة مختارة'],
  'Artisan partnerships': ['Partenariats avec les artisans', 'شراكات مع الحِرفيين'],
  'Custom commissions': ['Commandes sur mesure', 'طلبات حسب الرغبة'],
  'A gathering space for those who share our vision. Here, conversations become bridges between cultures, and stories become the fabric of our collective memory. Join us in building a community rooted in respect, curiosity, and shared heritage.': ['Un lieu de rencontre pour celles et ceux qui partagent notre vision. Ici, les conversations deviennent des ponts entre les cultures, et les histoires tissent notre mémoire collective. Rejoignez-nous pour bâtir une communauté fondée sur le respect, la curiosité et un héritage partagé.', 'فضاء يجمع كل من يشاركنا رؤيتنا. هنا تصير الأحاديث جسوراً بين الثقافات، وتصير الحكايات نسيج ذاكرتنا المشتركة. انضمّوا إلينا لبناء جماعة قائمة على الاحترام والفضول والتراث المشترك.'],
  'Cultural articles and essays': ['Articles et essais culturels', 'مقالات ودراسات ثقافية'],
  'Community events and gatherings': ['Événements et rencontres', 'فعاليات ولقاءات'],
  'Educational initiatives': ['Initiatives éducatives', 'مبادرات تربوية'],
  'Cross-cultural dialogues': ['Dialogues entre les cultures', 'حوارات بين الثقافات'],

  // ----- reader -----
  'Chapters': ['Chapitres', 'الفصول'],
  'Text size': ['Taille du texte', 'حجم النص'],
  'Theme': ['Thème', 'المظهر'],
  'Light': ['Clair', 'فاتح'],
  'Sepia': ['Sépia', 'بنّي'],
  'Dark': ['Sombre', 'داكن'],
  'Settings': ['Réglages', 'الإعدادات'],
  'Language': ['Langue', 'اللغة'],
  'Book not found.': ['Livre introuvable.', 'الكتاب غير موجود.']
};

// Texts that contain a number
const MOTIFS = [
  [/^(\d+)% read$/, ['$1 % lu', 'قُرئ $1%']],
  [/^([\d.]+) \/ 5 · (\d+) reviews?$/, ['$1 / 5 · $2 avis', '$1 / 5 · $2 رأي']],
  [/^Saffron (\d+ g)( · .+)?$/, ['Safran $1$2', 'زعفران $1$2']]
];

const SANS_TRAD = 'script, style, .page, .mesure, #listeChap, #titre, .grille .meta .n, .couverture, .avis-carte, [translate="no"]';

let langue = 'en';
try { langue = localStorage.getItem('langue') || ''; } catch (e) {}
// English by default; only a language the visitor chose themselves is kept.
if (!LANGUES[langue]) langue = 'en';

const ORIG_TEXTE = new WeakMap(), ORIG_HTML = new WeakMap(), ORIG_ATTR = new WeakMap();
let titreOrig = null, titrePose = null, observateur = null;

function traduireTexte(s) {
  if (langue === 'en') return null;
  const i = langue === 'fr' ? 0 : 1;
  if (TRAD[s]) return TRAD[s][i];
  for (const [re, r] of MOTIFS) if (re.test(s)) return s.replace(re, r[i]);
  return null;
}

function appliquerA(racine) {
  if (!racine || racine.nodeType !== 1) return;
  if (racine.closest && racine.closest(SANS_TRAD)) return;
  // 1. whole elements whose content holds simple markup (<em>, <br>)
  const elts = [racine, ...racine.querySelectorAll('h1, h2, h3, p, blockquote, li, a, span, b, label, summary')];
  elts.forEach(el => {
    if (el.closest(SANS_TRAD)) return;
    let orig = ORIG_HTML.get(el);
    if (orig === undefined) {
      if (!el.children.length || ![...el.children].every(c => c.tagName === 'EM' || c.tagName === 'BR')) return;
      orig = el.innerHTML.trim();
      if (!TRAD[orig]) return;
      ORIG_HTML.set(el, orig);
    }
    const t = traduireTexte(orig);
    const voulu = t === null ? orig : t;
    if (el.innerHTML !== voulu) el.innerHTML = voulu;
    el.dataset.traduit = '1';
  });
  // 2. text nodes
  const w = document.createTreeWalker(racine, NodeFilter.SHOW_TEXT);
  let n;
  while ((n = w.nextNode())) {
    const p = n.parentElement;
    if (!p || p.closest(SANS_TRAD) || p.closest('[data-traduit]')) continue;
    let orig = ORIG_TEXTE.get(n);
    if (orig === undefined) { orig = n.nodeValue; ORIG_TEXTE.set(n, orig); }
    const brut = orig.trim();
    if (!brut) continue;
    const t = traduireTexte(brut);
    const voulu = t === null ? orig : orig.replace(brut, t);
    if (n.nodeValue !== voulu) n.nodeValue = voulu;
  }
  // 3. attributes
  [racine, ...racine.querySelectorAll('[aria-label], [alt], [title], [placeholder]')].forEach(el => {
    if (el.closest(SANS_TRAD)) return;
    let o = ORIG_ATTR.get(el);
    if (!o) { o = {}; ['aria-label', 'alt', 'title', 'placeholder'].forEach(a => { if (el.hasAttribute(a)) o[a] = el.getAttribute(a); }); ORIG_ATTR.set(el, o); }
    for (const a in o) { const t = traduireTexte(o[a]); el.setAttribute(a, t === null ? o[a] : t); }
  });
}

function appliquerLangue() {
  const h = document.documentElement;
  if (observateur) observateur.disconnect();
  h.lang = langue;
  if (!h.hasAttribute('data-dir-fixe')) h.dir = langue === 'ar' ? 'rtl' : 'ltr';
  if (langue === 'ar' && !document.getElementById('polices-ar')) {
    const l = document.createElement('link');
    l.id = 'polices-ar'; l.rel = 'stylesheet';
    l.href = 'https://fonts.googleapis.com/css2?family=Amiri:ital,wght@0,400;0,700;1,400&family=Aref+Ruqaa:wght@400;700&family=Tajawal:wght@400;500;700&display=swap';
    document.head.appendChild(l);
  }
  if (titreOrig === null || document.title !== titrePose) titreOrig = document.title;
  const tt = traduireTexte(titreOrig); titrePose = tt === null ? titreOrig : tt; document.title = titrePose;
  appliquerA(document.body);
  document.querySelectorAll('.choix-langue button').forEach(b => b.classList.toggle('actif', b.dataset.l === langue));
  if (observateur) observateur.observe(document.body, { childList: true, subtree: true });
}

function changerLangue(l) {
  if (!LANGUES[l] || l === langue) return;
  langue = l;
  try { localStorage.setItem('langue', l); } catch (e) {}
  appliquerLangue();
  document.dispatchEvent(new CustomEvent('langue', { detail: l }));
}

function boutonLangues() {
  const d = document.createElement('div');
  d.className = 'choix-langue';
  d.setAttribute('translate', 'no');
  d.setAttribute('role', 'group');
  d.setAttribute('aria-label', 'Language / Langue / اللغة');
  Object.entries(LANGUES).forEach(([code, nom]) => {
    const b = document.createElement('button');
    b.type = 'button'; b.dataset.l = code; b.textContent = nom; b.lang = code;
    b.addEventListener('click', () => changerLangue(code));
    d.appendChild(b);
  });
  return d;
}

function placerBouton() {
  const ici = document.querySelector('[data-place-langue]');
  const nav = document.querySelector('nav.haut');
  if (ici) ici.appendChild(boutonLangues());
  else if (nav) nav.insertBefore(boutonLangues(), nav.querySelector('.retour'));
  else { const b = boutonLangues(); b.classList.add('flottant'); document.body.appendChild(b); }
}

function demarrerLangues() {
  placerBouton();
  observateur = new MutationObserver(ms => {
    observateur.disconnect();
    ms.forEach(m => m.addedNodes.forEach(n => {
      if (n.nodeType === 1) appliquerA(n);
      else if (n.nodeType === 3 && n.parentElement) appliquerA(n.parentElement);
    }));
    observateur.observe(document.body, { childList: true, subtree: true });
  });
  appliquerLangue();
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', demarrerLangues);
else demarrerLangues();
