// Hablamos course: Castilian Spanish (Spain), CEFR A1, built for living and working in Spain.
// Each unit teaches a small set of WORDS plus one grammar pattern (TIP), then practises them
// in many different SENTENCES that only use words already taught, so you learn to recombine
// words rather than memorise phrases. FORMS are extra inflections/fillers that get
// tap-to-translate glosses but aren't drilled on their own.
// Sentence: [spanish, english, "other accepted Spanish|...", "other accepted English|..."]
// Story line: [speaker, spanish, english]; question: {q, options:[correct, wrong, wrong]}

window.NAMES = { sam: "Sam (name)", lucía: "Lucía (name)", marco: "Marco (name)", carmen: "Carmen (name)", madrid: "Madrid", valencia: "Valencia", sevilla: "Seville", barcelona: "Barcelona" };

// Sets of forms that swap with each other. Used for "pick the right word" grammar exercises.
window.PARADIGMS = [
  ["soy", "eres", "es", "somos", "son"],
  ["estoy", "estás", "está", "estamos", "están"],
  ["quiero", "quieres", "quiere", "queremos", "queréis"],
  ["tengo", "tienes", "tiene", "tenemos"],
  ["voy", "vas", "va", "vamos", "van"],
  ["puedo", "puedes", "puede", "podemos", "podéis"],
  ["hablo", "hablas", "habla", "hablamos"],
  ["necesito", "necesitas", "necesita"],
  ["trabajo", "trabajas", "trabaja", "trabajamos"],
  ["empiezo", "empiezas", "empieza"],
  ["termino", "terminas", "termina"],
  ["el", "la", "los", "las"],
  ["un", "una"],
  ["gusta", "gustan"],
  ["al", "a la"],
  ["cuesta", "cuestan"],
  ["esta", "este"],
  ["rico", "rica"],
  ["me", "te"],
  ["conmigo", "contigo"],
  ["cansado", "cansada"],
  ["perdido", "perdida"],
  ["vegetariano", "vegetariana"]
];

window.COURSE = [
  {
    title: "Saludos", subtitle: "Say hello like a local", icon: "👋",
    tip: {
      title: "Hola, ¿qué tal?",
      body: `<p>Questions open with an upside-down <b>¿</b> and exclamations with <b>¡</b>: <i>¿Qué tal?</i>, <i>¡Hola!</i></p>
<p><b>Vale</b> is how people in Spain say "OK". You'll hear it a hundred times a day.</p>
<p><b>Buenos días</b> until lunch (about 2pm), then <b>buenas tardes</b> until dark, then <b>buenas noches</b>.</p>`
    },
    words: [
      ["hola", "hello"], ["adiós", "goodbye"], ["gracias", "thanks"], ["por favor", "please"],
      ["sí", "yes"], ["no", "no"], ["perdón", "sorry / excuse me"], ["vale", "OK"],
      ["buenos días", "good morning"], ["buenas tardes", "good afternoon"], ["buenas noches", "good night"],
      ["¿qué tal?", "how are you?"], ["bien", "good / well"], ["muy", "very"], ["y", "and"],
      ["tú", "you"], ["de nada", "you're welcome"], ["hasta luego", "see you later"], ["mucho gusto", "nice to meet you"]
    ],
    forms: [["muchas", "many"], ["muchas gracias", "thank you very much"], ["qué", "what"], ["tal", "such"], ["buenos", "good"], ["buenas", "good"], ["días", "days"], ["tardes", "afternoons"], ["noches", "nights"], ["hasta", "until"], ["luego", "later"]],
    sentences: [
      ["Hola, ¿qué tal?", "Hello, how are you?", "", "Hi, how are you?|Hi, how's it going?|Hello, how's it going?"],
      ["Muy bien, gracias.", "Very well, thanks.", "", "Very good, thanks.|Very well, thank you.|Very good, thank you."],
      ["Bien, ¿y tú?", "Good, and you?", "", "Fine, and you?|Well, and you?"],
      ["Buenos días.", "Good morning."],
      ["Buenas tardes, ¿qué tal?", "Good afternoon, how are you?"],
      ["Buenas noches.", "Good night.", "", "Good evening."],
      ["Sí, por favor.", "Yes, please."],
      ["No, gracias.", "No, thanks.", "", "No, thank you."],
      ["Muchas gracias.", "Thank you very much.", "", "Thanks a lot.|Many thanks."],
      ["De nada.", "You're welcome."],
      ["Adiós, hasta luego.", "Goodbye, see you later.", "", "Bye, see you later."],
      ["Perdón.", "Sorry.", "", "Excuse me."],
      ["Vale, gracias.", "OK, thanks.", "", "OK, thank you.|Okay, thanks."],
      ["Hola, mucho gusto.", "Hello, nice to meet you.", "", "Hi, nice to meet you."],
      ["Vale, hasta luego.", "OK, see you later.", "", "Okay, see you later."],
      ["Sí, muy bien.", "Yes, very good.", "", "Yes, very well."],
      ["Hola, buenos días.", "Hello, good morning.", "", "Hi, good morning."],
      ["Buenas tardes, mucho gusto.", "Good afternoon, nice to meet you."],
      ["Perdón, gracias.", "Sorry, thanks.", "", "Excuse me, thanks."]
    ],
    story: {
      title: "Buenos días", lines: [
        ["Lucía", "¡Hola! Buenos días.", "Hi! Good morning."],
        ["Sam", "Buenos días. ¿Qué tal?", "Good morning. How are you?"],
        ["Lucía", "Muy bien, gracias. ¿Y tú?", "Very well, thanks. And you?"],
        { q: "How is Lucía?", options: ["Very well", "Not great", "Tired"] },
        ["Sam", "Bien, gracias.", "Good, thanks."],
        ["Lucía", "¡Vale! Hasta luego.", "OK! See you later."],
        ["Sam", "Adiós, hasta luego.", "Bye, see you later."],
        { q: "What does \"hasta luego\" mean?", options: ["See you later", "Good morning", "Thank you"] }
      ]
    }
  },
  {
    title: "En el bar", subtitle: "Order coffee, beer and the bill", icon: "☕",
    tip: {
      title: "Masculine and feminine",
      body: `<p>Every noun is masculine or feminine, and "a" and "the" change to match:</p>
<p>🔵 <b>un</b> café · <b>el</b> café &nbsp;&nbsp; 🔴 <b>una</b> cerveza · <b>la</b> cerveza</p>
<p>Words ending in <b>-a</b> are usually feminine. Learn each noun with its <i>un/una</i>.</p>
<p>At the bar, <b>¿Me pones…?</b> ("will you get me…?") is the normal, friendly way to order in Spain.</p>`
    },
    words: [
      ["un café", "a coffee"], ["un té", "a tea"], ["una cerveza", "a beer"], ["una caña", "a small draught beer"],
      ["agua", "water"], ["un vino", "a wine"], ["un zumo", "a juice"], ["con", "with"], ["sin", "without"],
      ["leche", "milk"], ["quiero", "I want"], ["quieres", "you want"], ["para mí", "for me"], ["para ti", "for you"],
      ["la cuenta", "the bill"], ["¿me pones…?", "can I get…?"], ["también", "too / also"], ["o", "or"]
    ],
    forms: [["un", "a (masc.)"], ["una", "a (fem.)"], ["el", "the (masc.)"], ["la", "the (fem.)"], ["café", "coffee"], ["té", "tea"], ["cerveza", "beer"], ["caña", "small beer"], ["vino", "wine"], ["zumo", "juice"], ["cuenta", "bill"], ["para", "for"], ["mí", "me"], ["ti", "you"], ["me", "(to) me"], ["pones", "you put / get"], ["me pones", "can I get"], ["de", "of"], ["naranja", "orange"], ["tinto", "red (wine)"], ["blanco", "white"], ["gas", "fizz"], ["con gas", "sparkling"], ["sin gas", "still"], ["algo", "something"], ["más", "more"], ["algo más", "anything else"]],
    sentences: [
      ["Un café, por favor.", "A coffee, please."],
      ["Quiero un café con leche.", "I want a coffee with milk.", "", "I'd like a coffee with milk.|I want a white coffee."],
      ["Quiero un té sin leche.", "I want a tea without milk.", "", "I'd like a tea without milk."],
      ["Una cerveza, por favor.", "A beer, please."],
      ["¿Me pones una caña?", "Can I get a small beer?", "", "Can I have a small beer?|Could I get a small beer?"],
      ["¿Me pones un vino tinto?", "Can I get a red wine?", "", "Can I have a red wine?|Could I get a red wine?"],
      ["Agua sin gas, por favor.", "Still water, please.", "", "Water without gas, please."],
      ["Agua con gas.", "Sparkling water."],
      ["Un zumo de naranja, por favor.", "An orange juice, please."],
      ["Para mí, un café.", "For me, a coffee.", "", "A coffee for me."],
      ["Para mí también.", "For me too.", "", "Me too."],
      ["Quiero una cerveza también.", "I want a beer too.", "", "I also want a beer.|I want a beer as well."],
      ["¿Quieres un café?", "Do you want a coffee?", "", "Would you like a coffee?"],
      ["¿Quieres agua?", "Do you want water?", "", "Do you want some water?|Would you like water?"],
      ["No, gracias, quiero un té.", "No, thanks, I want a tea.", "", "No, thank you, I want a tea."],
      ["La cuenta, por favor.", "The bill, please.", "", "The check, please."],
      ["Un café y una caña, por favor.", "A coffee and a small beer, please."],
      ["¿Un café o un té?", "A coffee or a tea?"],
      ["Un vino blanco para mí.", "A white wine for me."],
      ["¿Y para ti?", "And for you?"],
      ["Sí, con leche, gracias.", "Yes, with milk, thanks.", "", "Yes, with milk, thank you."],
      ["¿Quieres un vino o una cerveza?", "Do you want a wine or a beer?", "", "Would you like a wine or a beer?"]
    ],
    story: {
      title: "Una caña, por favor", lines: [
        ["Camarero", "Hola, buenas tardes.", "Hi, good afternoon."],
        ["Sam", "Buenas tardes. ¿Me pones una caña, por favor?", "Good afternoon. Can I get a small beer, please?"],
        ["Camarero", "Vale. ¿Y para ti?", "OK. And for you?"],
        ["Lucía", "Para mí, un café con leche.", "For me, a coffee with milk."],
        { q: "What does Lucía order?", options: ["A coffee with milk", "A red wine", "A tea without milk"] },
        ["Camarero", "¿Algo más?", "Anything else?"],
        ["Sam", "No, gracias. La cuenta, por favor.", "No, thanks. The bill, please."],
        { q: "What does Sam order?", options: ["A small beer", "A coffee with milk", "Water"] },
        { q: "What does Sam ask for at the end?", options: ["The bill", "Another beer", "Water"] }
      ]
    }
  },
  {
    title: "Conocer gente", subtitle: "Introduce yourself", icon: "🙋",
    tip: {
      title: "Ser: who you are",
      body: `<p><b>Ser</b> = to be (who you are, where you're from):</p>
<p>yo <b>soy</b> · tú <b>eres</b> · él/ella <b>es</b></p>
<p>Spanish usually drops "I" and "you", because the verb already says who: <b>Soy de Nueva Zelanda</b> = I'm from New Zealand.</p>
<p>Use <b>tú</b> with people your age. It's normal in Spain, even with strangers.</p>`
    },
    words: [
      ["yo", "I"], ["él", "he"], ["ella", "she"], ["soy", "I am"], ["eres", "you are"], ["es", "he/she/it is"],
      ["de", "from / of"], ["me llamo", "my name is"], ["¿cómo te llamas?", "what's your name?"],
      ["¿de dónde eres?", "where are you from?"], ["Nueva Zelanda", "New Zealand"], ["España", "Spain"],
      ["hablo", "I speak"], ["hablas", "you speak"], ["inglés", "English"], ["español", "Spanish"],
      ["un poco", "a little"], ["mi", "my"], ["amigo", "friend (m)"], ["amiga", "friend (f)"], ["pareja", "partner"]
    ],
    forms: [["llamo", "I call (myself)"], ["te llamas", "your name is"], ["llamas", "you call"], ["se llama", "his/her name is"], ["se", "(him/her)self"], ["llama", "calls"], ["cómo", "how"], ["dónde", "where"], ["habla", "speaks"], ["poco", "little"], ["nueva", "new"], ["zelanda", "Zealand"], ["qué bien", "how nice"]],
    sentences: [
      ["Me llamo Sam.", "My name is Sam.", "Soy Sam.", "I'm Sam.|I am Sam."],
      ["¿Cómo te llamas?", "What's your name?", "", "What is your name?"],
      ["Ella se llama Lucía.", "Her name is Lucía.", "Se llama Lucía.", "Her name is Lucia.|She's called Lucía."],
      ["Soy de Nueva Zelanda.", "I'm from New Zealand.", "Yo soy de Nueva Zelanda.", "I am from New Zealand."],
      ["¿De dónde eres?", "Where are you from?", "¿Tú de dónde eres?"],
      ["Él es de España.", "He's from Spain.", "Es de España.", "He is from Spain."],
      ["Lucía es de Madrid.", "Lucía is from Madrid.", "", "Lucia is from Madrid."],
      ["Ella es mi amiga.", "She's my friend.", "Es mi amiga.", "She is my friend."],
      ["Él es mi pareja.", "He's my partner.", "Es mi pareja.", "He is my partner."],
      ["Ella es mi pareja.", "She's my partner.", "Es mi pareja.", "She is my partner."],
      ["Hablo inglés.", "I speak English.", "Yo hablo inglés."],
      ["Hablo un poco de español.", "I speak a little Spanish.", "Hablo un poco español."],
      ["¿Hablas inglés?", "Do you speak English?"],
      ["Sí, hablo un poco.", "Yes, I speak a little."],
      ["No hablo español.", "I don't speak Spanish.", "Yo no hablo español.", "I do not speak Spanish."],
      ["Yo soy Sam, ¿y tú?", "I'm Sam, and you?", "Soy Sam, ¿y tú?", "I am Sam, and you?"],
      ["Mucho gusto, Lucía.", "Nice to meet you, Lucía.", "", "Nice to meet you, Lucia."],
      ["¿Eres de España?", "Are you from Spain?"],
      ["No, soy de Nueva Zelanda.", "No, I'm from New Zealand.", "", "No, I am from New Zealand."],
      ["Él habla español.", "He speaks Spanish."],
      ["Mi amigo es de Madrid.", "My friend is from Madrid."],
      ["Mi pareja habla un poco de español.", "My partner speaks a little Spanish.", "Mi pareja habla un poco español."]
    ],
    story: {
      title: "En el hostal", lines: [
        ["Marco", "Hola, ¿cómo te llamas?", "Hi, what's your name?"],
        ["Sam", "Me llamo Sam. ¿Y tú?", "My name is Sam. And you?"],
        ["Marco", "Soy Marco. ¿De dónde eres?", "I'm Marco. Where are you from?"],
        ["Sam", "Soy de Nueva Zelanda.", "I'm from New Zealand."],
        { q: "Where is Sam from?", options: ["New Zealand", "Spain", "Madrid"] },
        ["Marco", "¡Qué bien! ¿Hablas español?", "How nice! Do you speak Spanish?"],
        ["Sam", "Un poco. Hablo inglés.", "A little. I speak English."],
        ["Marco", "Vale. Yo hablo un poco de inglés.", "OK. I speak a little English."],
        { q: "What does Sam speak?", options: ["English and a little Spanish", "Only Spanish", "No English"] }
      ]
    }
  },
  {
    title: "¿Dónde está?", subtitle: "Find your way around", icon: "🧭",
    tip: {
      title: "Estar: where things are",
      body: `<p>For <b>location</b>, Spanish uses <b>estar</b>, not ser:</p>
<p>yo <b>estoy</b> · tú <b>estás</b> · él/ella <b>está</b></p>
<p><b>¿Dónde está el baño?</b> = Where's the toilet? &nbsp; <b>Estoy en la playa</b> = I'm at the beach.</p>
<p>Ser says what something <i>is</i>; estar says where it is (and, later, how it is).</p>`
    },
    words: [
      ["¿dónde está…?", "where is…?"], ["el baño", "the toilet"], ["la estación", "the station"], ["el hotel", "the hotel"],
      ["la playa", "the beach"], ["la calle", "the street"], ["aquí", "here"], ["allí", "there"], ["cerca", "near"],
      ["lejos", "far"], ["a la derecha", "on the right"], ["a la izquierda", "on the left"], ["todo recto", "straight ahead"],
      ["está", "is (location)"], ["estoy", "I am (location)"], ["estás", "you are (location)"], ["en", "in / at"], ["perdido", "lost"]
    ],
    forms: [["baño", "toilet / bathroom"], ["estación", "station"], ["hotel", "hotel"], ["playa", "beach"], ["calle", "street"], ["a", "to / on"], ["derecha", "right"], ["izquierda", "left"], ["todo", "all"], ["recto", "straight"], ["perdida", "lost (f)"], ["cerca de aquí", "near here"]],
    sentences: [
      ["¿Dónde está el baño?", "Where is the toilet?", "", "Where's the toilet?|Where is the bathroom?|Where's the bathroom?"],
      ["¿Dónde está la estación?", "Where is the station?", "", "Where's the station?"],
      ["El baño está allí.", "The toilet is there.", "", "The bathroom is there.|The toilet is over there.|The bathroom is over there."],
      ["La playa está cerca.", "The beach is near.", "", "The beach is close.|The beach is nearby."],
      ["El hotel está lejos.", "The hotel is far.", "", "The hotel is far away."],
      ["La estación está a la derecha.", "The station is on the right."],
      ["El baño está a la izquierda.", "The toilet is on the left.", "", "The bathroom is on the left."],
      ["Todo recto y a la derecha.", "Straight ahead and to the right.", "", "Straight on and to the right.|Straight ahead and on the right."],
      ["¿Está cerca de aquí?", "Is it near here?", "", "Is it close to here?|Is it close by?"],
      ["Sí, está aquí.", "Yes, it's here.", "", "Yes, it is here."],
      ["No, está lejos.", "No, it's far.", "", "No, it is far.|No, it's far away."],
      ["Estoy perdido.", "I'm lost.", "Estoy perdida.", "I am lost."],
      ["¿Dónde estás?", "Where are you?"],
      ["Estoy en el hotel.", "I'm at the hotel.", "", "I am at the hotel.|I'm in the hotel."],
      ["Estoy en la playa.", "I'm at the beach.", "", "I am at the beach.|I'm on the beach."],
      ["La calle está a la izquierda.", "The street is on the left."],
      ["Perdón, ¿dónde está la playa?", "Excuse me, where is the beach?", "", "Sorry, where is the beach?|Excuse me, where's the beach?"],
      ["Él está en la estación.", "He's at the station.", "", "He is at the station."],
      ["Ella está aquí.", "She's here.", "", "She is here."],
      ["Mi amiga está en el hotel.", "My friend is at the hotel.", "", "My friend is in the hotel."],
      ["¿Estás en la calle?", "Are you in the street?", "", "Are you on the street?"]
    ],
    story: {
      title: "Perdido en Valencia", lines: [
        ["Sam", "Perdón, ¿dónde está la estación?", "Excuse me, where's the station?"],
        ["Señora", "La estación está cerca. Todo recto.", "The station is near. Straight ahead."],
        ["Sam", "¿Todo recto?", "Straight ahead?"],
        ["Señora", "Sí, y a la izquierda.", "Yes, and to the left."],
        { q: "How does Sam get to the station?", options: ["Straight ahead, then left", "Turn right, it's far", "It's next to the beach"] },
        ["Sam", "¿Y la playa? ¿Está cerca?", "And the beach? Is it near?"],
        ["Señora", "No, la playa está lejos.", "No, the beach is far."],
        ["Sam", "Vale, muchas gracias.", "OK, thank you very much."],
        ["Señora", "De nada. ¡Adiós!", "You're welcome. Bye!"],
        { q: "Is the beach near?", options: ["No, it's far", "Yes, it's here", "It's on the right"] }
      ]
    }
  },
  {
    title: "Números", subtitle: "Prices and paying", icon: "💶",
    tip: {
      title: "Numbers and plurals",
      body: `<p>1 uno · 2 dos · 3 tres · 4 cuatro · 5 cinco · 6 seis · 7 siete · 8 ocho · 9 nueve · 10 diez · 20 veinte · 100 cien</p>
<p>Prices: <b>Son diez euros</b> (they are ten euros), but <b>Es un euro</b>.</p>
<p>Plurals add <b>-s</b>: un café → dos caf<b>és</b>, una cerveza → tres cerveza<b>s</b>.</p>`
    },
    words: [
      ["uno", "one"], ["dos", "two"], ["tres", "three"], ["cuatro", "four"], ["cinco", "five"], ["seis", "six"],
      ["siete", "seven"], ["ocho", "eight"], ["nueve", "nine"], ["diez", "ten"], ["veinte", "twenty"], ["cien", "a hundred"],
      ["euros", "euros"], ["¿cuánto cuesta?", "how much does it cost?"], ["¿cuánto es?", "how much is it?"],
      ["caro", "expensive"], ["barato", "cheap"], ["la tarjeta", "the card"], ["en efectivo", "in cash"], ["¿puedo pagar…?", "can I pay…?"]
    ],
    forms: [["cuánto", "how much"], ["cuesta", "costs"], ["cuestan", "cost"], ["son", "they are"], ["euro", "euro"], ["puedo", "I can"], ["pagar", "to pay"], ["tarjeta", "card"], ["con tarjeta", "by card"], ["efectivo", "cash"], ["cafés", "coffees"], ["cervezas", "beers"], ["pago", "I pay"], ["esta", "this one"], ["claro", "of course"], ["un euro", "one euro"]],
    sentences: [
      ["¿Cuánto cuesta?", "How much does it cost?", "", "How much is it?"],
      ["¿Cuánto es?", "How much is it?", "", "How much is that?"],
      ["Son diez euros.", "It's ten euros.", "", "That's ten euros.|It is ten euros."],
      ["Son cinco euros.", "It's five euros.", "", "That's five euros.|It is five euros."],
      ["Es un euro.", "It's one euro.", "", "It's a euro.|It is one euro."],
      ["Son veinte euros.", "It's twenty euros.", "", "That's twenty euros.|It is twenty euros."],
      ["Dos cafés, por favor.", "Two coffees, please."],
      ["Tres cervezas, por favor.", "Three beers, please."],
      ["Es muy caro.", "It's very expensive.", "", "It is very expensive.|That's very expensive."],
      ["Es barato.", "It's cheap.", "", "It is cheap."],
      ["No es caro.", "It's not expensive.", "", "It isn't expensive.|It is not expensive."],
      ["¿Puedo pagar con tarjeta?", "Can I pay by card?", "", "Can I pay with card?|Can I pay with a card?"],
      ["Sí, con tarjeta.", "Yes, by card.", "", "Yes, with card."],
      ["Pago en efectivo.", "I'll pay in cash.", "", "I pay in cash.|I pay cash.|I'll pay cash."],
      ["¿Puedo pagar en efectivo?", "Can I pay in cash?", "", "Can I pay cash?"],
      ["El café cuesta dos euros.", "The coffee costs two euros."],
      ["La cerveza cuesta tres euros.", "The beer costs three euros."],
      ["Son cien euros.", "It's a hundred euros.", "", "It's one hundred euros.|That's a hundred euros."],
      ["Cuatro cafés con leche.", "Four coffees with milk.", "", "Four white coffees."],
      ["El vino es muy barato.", "The wine is very cheap."],
      ["¿Cuánto cuesta la cerveza?", "How much does the beer cost?", "", "How much is the beer?"]
    ],
    story: {
      title: "En la tienda", lines: [
        ["Sam", "Hola. ¿Cuánto cuesta?", "Hi. How much does it cost?"],
        ["Dependienta", "Veinte euros.", "Twenty euros."],
        ["Sam", "Es un poco caro…", "It's a bit expensive…"],
        ["Dependienta", "Y esta cuesta diez euros.", "And this one costs ten euros."],
        { q: "How much is the first one?", options: ["20 euros", "10 euros", "100 euros"] },
        ["Sam", "Vale. ¿Puedo pagar con tarjeta?", "OK. Can I pay by card?"],
        ["Dependienta", "Sí, claro.", "Yes, of course."],
        { q: "How does Sam want to pay?", options: ["By card", "In cash", "Sam doesn't buy it"] }
      ]
    }
  },
  {
    title: "La comida", subtitle: "Food, likes and eating out", icon: "🥘",
    tip: {
      title: "Me gusta / me gustan",
      body: `<p>Spanish says "it pleases me" instead of "I like":</p>
<p><b>Me gusta</b> + one thing: me gusta el queso.<br><b>Me gustan</b> + several things: me gustan las patatas.</p>
<p><b>¿Te gusta?</b> = Do you like it? &nbsp; <b>No me gusta</b> = I don't like it.</p>
<p>Food that tastes great is <b>rico/rica</b>: <i>¡Está muy rico!</i></p>`
    },
    words: [
      ["tengo hambre", "I'm hungry"], ["tengo sed", "I'm thirsty"], ["me gusta", "I like (one thing)"], ["me gustan", "I like (several)"],
      ["el pan", "bread"], ["el queso", "cheese"], ["el jamón", "ham"], ["la tortilla", "Spanish omelette"], ["las patatas", "potatoes / chips"],
      ["el pescado", "fish"], ["el pollo", "chicken"], ["la carne", "meat"], ["la ensalada", "salad"], ["vegetariano", "vegetarian"],
      ["rico", "tasty"], ["mucho", "a lot"], ["pero", "but"], ["¿qué me recomiendas?", "what do you recommend?"]
    ],
    forms: [["tengo", "I have"], ["tienes", "you have"], ["tiene", "has"], ["hambre", "hunger"], ["sed", "thirst"], ["gusta", "pleases"], ["gustan", "please"], ["te gusta", "do you like"], ["te", "(to) you"], ["las", "the (fem. pl.)"], ["los", "the (masc. pl.)"], ["pan", "bread"], ["queso", "cheese"], ["jamón", "ham"], ["tortilla", "Spanish omelette"], ["patatas", "potatoes"], ["pescado", "fish"], ["pollo", "chicken"], ["carne", "meat"], ["ensalada", "salad"], ["vegetariana", "vegetarian (f)"], ["rica", "tasty"], ["recomiendas", "you recommend"], ["recomiendo", "I recommend"], ["te recomiendo", "I recommend"], ["como", "I eat"], ["queréis", "you all want"]],
    sentences: [
      ["Tengo hambre.", "I'm hungry.", "", "I am hungry."],
      ["Tengo sed.", "I'm thirsty.", "", "I am thirsty."],
      ["Me gusta el queso.", "I like cheese.", "", "I like the cheese."],
      ["Me gusta mucho el jamón.", "I really like ham.", "", "I like ham a lot.|I like the ham a lot.|I really like the ham."],
      ["No me gusta el pescado.", "I don't like fish.", "", "I do not like fish.|I don't like the fish."],
      ["Me gustan las patatas.", "I like potatoes.", "", "I like chips.|I like the potatoes.|I like the chips."],
      ["¿Te gusta la tortilla?", "Do you like Spanish omelette?", "", "Do you like tortilla?|Do you like the tortilla?|Do you like the omelette?"],
      ["Sí, me gusta mucho.", "Yes, I like it a lot.", "", "Yes, I really like it."],
      ["Soy vegetariano.", "I'm vegetarian.", "Soy vegetariana.", "I am vegetarian."],
      ["No como carne.", "I don't eat meat.", "", "I do not eat meat."],
      ["Quiero el pollo con patatas.", "I want the chicken with chips.", "", "I want the chicken with potatoes.|I'd like the chicken with chips."],
      ["Una ensalada, por favor.", "A salad, please."],
      ["El pan está muy rico.", "The bread is really tasty.", "", "The bread is very tasty.|The bread is delicious."],
      ["¡Está muy rico!", "It's delicious!", "", "It's very tasty!|It's really tasty!"],
      ["¿Qué me recomiendas?", "What do you recommend?", "", "What would you recommend?"],
      ["Te recomiendo la tortilla.", "I recommend the tortilla.", "", "I recommend the Spanish omelette."],
      ["Tengo hambre, ¿y tú?", "I'm hungry, and you?", "", "I am hungry, and you?"],
      ["¿Tienes sed?", "Are you thirsty?"],
      ["Me gusta el pescado, pero no me gusta la carne.", "I like fish, but I don't like meat."],
      ["Quiero pan con queso.", "I want bread with cheese.", "", "I'd like bread with cheese."],
      ["La ensalada tiene jamón.", "The salad has ham.", "", "The salad has ham in it."],
      ["Me gustan las patatas, pero no me gusta el pollo.", "I like potatoes, but I don't like chicken.", "", "I like chips, but I don't like chicken."]
    ],
    story: {
      title: "El menú del día", lines: [
        ["Camarera", "Hola, ¿qué queréis?", "Hi, what would you (both) like?"],
        ["Sam", "¿Qué me recomiendas?", "What do you recommend?"],
        ["Camarera", "Te recomiendo la tortilla. ¡Está muy rica!", "I recommend the tortilla. It's delicious!"],
        { q: "What does the waitress recommend?", options: ["The tortilla", "The fish", "The chicken"] },
        ["Lucía", "Yo soy vegetariana. ¿La tortilla tiene jamón?", "I'm vegetarian. Does the tortilla have ham?"],
        ["Camarera", "No, no tiene jamón.", "No, it doesn't have ham."],
        ["Lucía", "Vale, para mí la tortilla.", "OK, the tortilla for me."],
        ["Sam", "Y para mí, el pollo con patatas.", "And for me, the chicken with chips."],
        { q: "Why does Lucía ask about ham?", options: ["She's vegetarian", "She loves ham", "She's very hungry"] },
        { q: "\"¿Qué queréis?\" uses queréis. Who is the waitress talking to?", options: ["Both of them", "Only Sam", "Herself"] }
      ]
    }
  },
  {
    title: "De viaje", subtitle: "Trains, buses and times", icon: "🚆",
    tip: {
      title: "Ir: to go",
      body: `<p><b>voy</b> (I go) · <b>vas</b> (you go) · <b>va</b> (he/she goes) · <b>vamos</b> (we go / let's go)</p>
<p><b>a + el = al</b>: voy <b>al</b> hotel, but voy <b>a la</b> playa.</p>
<p>Times: <b>a las tres</b> = at three. &nbsp; <b>¿A qué hora…?</b> = At what time…?</p>
<p>Transport uses <b>en</b>: en tren, en autobús.</p>`
    },
    words: [
      ["voy", "I go / I'm going"], ["vas", "you go"], ["va", "he/she goes"], ["vamos", "we go / let's go"], ["a", "to"], ["al", "to the"],
      ["el tren", "the train"], ["el autobús", "the bus"], ["el metro", "the metro"], ["el billete", "the ticket"],
      ["hoy", "today"], ["mañana", "tomorrow"], ["ahora", "now"], ["luego", "later"], ["¿a qué hora?", "at what time?"],
      ["a las…", "at… (time)"], ["sale", "leaves"]
    ],
    forms: [["tren", "train"], ["autobús", "bus"], ["metro", "metro"], ["billete", "ticket"], ["hora", "hour / time"], ["las", "the"], ["para", "for / to"], ["ida y vuelta", "return"], ["de ida y vuelta", "return"], ["ida", "outward"], ["vuelta", "return"], ["hasta mañana", "see you tomorrow"], ["bar", "bar"], ["el bar", "the bar"]],
    sentences: [
      ["Voy a la playa.", "I'm going to the beach.", "", "I go to the beach.|I am going to the beach."],
      ["Voy al hotel.", "I'm going to the hotel.", "", "I am going to the hotel.|I go to the hotel."],
      ["¿Vas a la estación?", "Are you going to the station?", "", "Do you go to the station?"],
      ["Vamos a la playa.", "Let's go to the beach.", "", "We're going to the beach.|We are going to the beach."],
      ["Vamos al bar.", "Let's go to the bar.", "", "We're going to the bar.|We are going to the bar."],
      ["Mañana voy a Madrid.", "Tomorrow I'm going to Madrid.", "Voy a Madrid mañana.", "I'm going to Madrid tomorrow."],
      ["Hoy vamos a Valencia.", "Today we're going to Valencia.", "Vamos a Valencia hoy.", "We're going to Valencia today."],
      ["Voy en tren.", "I'm going by train.", "", "I go by train."],
      ["Vamos en autobús.", "We're going by bus.", "", "Let's go by bus.|We go by bus."],
      ["¿Dónde está el metro?", "Where is the metro?", "", "Where's the metro?|Where is the subway?"],
      ["Un billete para Sevilla, por favor.", "A ticket to Seville, please.", "", "A ticket for Seville, please.|A ticket to Sevilla, please."],
      ["Un billete de ida y vuelta.", "A return ticket.", "", "A round-trip ticket."],
      ["¿A qué hora sale el tren?", "What time does the train leave?", "", "At what time does the train leave?"],
      ["El tren sale a las tres.", "The train leaves at three.", "", "The train leaves at three o'clock."],
      ["El autobús sale a las diez.", "The bus leaves at ten.", "", "The bus leaves at ten o'clock."],
      ["¿A qué hora vamos?", "What time are we going?", "", "At what time are we going?|What time do we go?"],
      ["Vamos ahora.", "Let's go now.", "", "We're going now."],
      ["Hasta mañana.", "See you tomorrow."],
      ["Voy luego.", "I'll go later.", "", "I'm going later."],
      ["¿Vas al bar hoy?", "Are you going to the bar today?"],
      ["Ella va a Barcelona en tren.", "She's going to Barcelona by train.", "", "She goes to Barcelona by train."],
      ["El metro está cerca.", "The metro is near.", "", "The metro is close.|The metro is nearby."]
    ],
    story: {
      title: "En la estación", lines: [
        ["Sam", "Hola. Un billete para Sevilla, por favor.", "Hi. A ticket to Seville, please."],
        ["Taquillero", "¿Para hoy?", "For today?"],
        ["Sam", "No, para mañana.", "No, for tomorrow."],
        ["Taquillero", "¿De ida y vuelta?", "Return?"],
        ["Sam", "Sí. ¿A qué hora sale el tren?", "Yes. What time does the train leave?"],
        ["Taquillero", "Sale a las diez. Son veinte euros.", "It leaves at ten. It's twenty euros."],
        { q: "When is Sam travelling?", options: ["Tomorrow", "Today", "Now"] },
        { q: "What time does the train leave?", options: ["At ten", "At three", "At two"] },
        ["Sam", "Vale. ¿Puedo pagar con tarjeta?", "OK. Can I pay by card?"],
        ["Taquillero", "Sí, claro.", "Yes, of course."]
      ]
    }
  },
  {
    title: "Necesito…", subtitle: "Hostels, problems and help", icon: "🛏️",
    tip: {
      title: "Tener, poder, necesitar",
      body: `<p><b>tengo</b> (I have) · <b>tienes</b> (you have) · <b>tiene</b> (he/she/it has)</p>
<p><b>puedo</b> (I can) · <b>puedes</b> (you can)</p>
<p>After <i>puedo</i> or <i>necesito</i>, the next verb stays in its basic form: <b>¿Puedo pagar?</b> · <b>Necesito comer</b>.</p>
<p><b>¿Tienes…?</b> is the easy way to ask "do you have…?"</p>`
    },
    words: [
      ["necesito", "I need"], ["tienes", "you have"], ["tiene", "he/she/it has"], ["puedes", "you can"], ["puedo", "I can"],
      ["una habitación", "a room"], ["la llave", "the key"], ["el wifi", "the wifi"], ["la contraseña", "the password"],
      ["el móvil", "the mobile phone"], ["ayuda", "help"], ["no entiendo", "I don't understand"], ["repetir", "to repeat"],
      ["más despacio", "more slowly"], ["una reserva", "a booking"], ["no funciona", "doesn't work"], ["la ducha", "the shower"]
    ],
    forms: [["habitación", "room"], ["llave", "key"], ["wifi", "wifi"], ["contraseña", "password"], ["móvil", "mobile"], ["entiendo", "I understand"], ["despacio", "slowly"], ["reserva", "booking"], ["funciona", "works"], ["ducha", "shower"], ["noches", "nights"], ["cuál", "which / what"], ["del", "of the"], ["un cargador", "a charger"], ["cargador", "charger"], ["ayudarme", "help me"], ["un problema", "a problem"], ["problema", "problem"], ["dejar", "to leave"], ["la maleta", "the suitcase"], ["maleta", "suitcase"], ["aquí tienes", "here you go"]],
    sentences: [
      ["Tengo una reserva.", "I have a booking.", "", "I have a reservation."],
      ["Necesito una habitación.", "I need a room."],
      ["Una habitación para dos, por favor.", "A room for two, please."],
      ["Para dos noches.", "For two nights."],
      ["¿Tienes una habitación para hoy?", "Do you have a room for today?", "", "Do you have a room for tonight?"],
      ["¿Cuál es la contraseña del wifi?", "What's the wifi password?", "", "What is the wifi password?|What is the password for the wifi?"],
      ["¿Tienes wifi?", "Do you have wifi?"],
      ["Necesito la llave.", "I need the key."],
      ["La ducha no funciona.", "The shower doesn't work.", "", "The shower isn't working.|The shower is not working."],
      ["El wifi no funciona.", "The wifi doesn't work.", "", "The wifi isn't working.|The wifi is not working."],
      ["Necesito un cargador para el móvil.", "I need a charger for my phone.", "", "I need a phone charger.|I need a charger for the phone.|I need a charger for my mobile."],
      ["No entiendo.", "I don't understand.", "Yo no entiendo.", "I do not understand."],
      ["¿Puedes repetir, por favor?", "Can you repeat, please?", "", "Can you repeat that, please?|Could you repeat, please?"],
      ["Más despacio, por favor.", "More slowly, please.", "", "Slower, please."],
      ["Necesito ayuda.", "I need help."],
      ["¿Puedes ayudarme?", "Can you help me?", "", "Could you help me?"],
      ["¿Puedo pagar mañana?", "Can I pay tomorrow?"],
      ["Tengo un problema.", "I have a problem.", "", "I've got a problem."],
      ["¿Puedo dejar la maleta aquí?", "Can I leave my suitcase here?", "", "Can I leave the suitcase here?"],
      ["Mi móvil no funciona.", "My phone doesn't work.", "", "My phone isn't working.|My mobile doesn't work."],
      ["¿Tienes la llave?", "Do you have the key?", "", "Have you got the key?"],
      ["El hotel tiene wifi.", "The hotel has wifi."]
    ],
    story: {
      title: "En el hostal", lines: [
        ["Recepcionista", "Buenas noches. ¿Tienes una reserva?", "Good evening. Do you have a booking?"],
        ["Sam", "Sí, tengo una reserva para dos noches.", "Yes, I have a booking for two nights."],
        ["Recepcionista", "Vale. Aquí tienes la llave.", "OK. Here's the key."],
        { q: "How many nights is the booking?", options: ["Two", "One", "Ten"] },
        ["Sam", "Gracias. ¿Cuál es la contraseña del wifi?", "Thanks. What's the wifi password?"],
        ["Recepcionista", "Es playa veinte.", "It's playa veinte."],
        ["Sam", "Perdón, no entiendo. ¿Puedes repetir más despacio?", "Sorry, I don't understand. Can you repeat more slowly?"],
        ["Recepcionista", "Sí: playa… veinte.", "Yes: playa… veinte."],
        { q: "What's the wifi password?", options: ["playa veinte", "hotel diez", "playa dos"] },
        { q: "Why does Sam ask her to repeat?", options: ["Sam didn't understand", "Sam wants another room", "Sam lost the key"] }
      ]
    }
  },
  {
    title: "Trabajo", subtitle: "Jobs, shifts and days", icon: "💼",
    tip: {
      title: "Verbs ending in -ar",
      body: `<p>Most verbs follow this pattern. <b>trabajar</b> (to work):</p>
<p>trabaj<b>o</b> (I) · trabaj<b>as</b> (you) · trabaj<b>a</b> (he/she) · trabaj<b>amos</b> (we)</p>
<p>Same for <i>hablar</i>, <i>terminar</i>, <i>buscar</i>, <i>necesitar</i>. Learn one, you know them all.</p>
<p>Days take <b>el</b>: <b>el lunes</b> = on Monday.</p>`
    },
    words: [
      ["trabajo", "I work / work"], ["trabajas", "you work"], ["trabaja", "he/she works"], ["trabajamos", "we work"],
      ["busco", "I'm looking for"], ["el turno", "the shift"], ["el jefe", "the boss (m)"], ["la jefa", "the boss (f)"],
      ["empiezo", "I start"], ["termino", "I finish"], ["cansado", "tired"], ["libre", "free / off"],
      ["el lunes", "Monday"], ["el martes", "Tuesday"], ["el miércoles", "Wednesday"], ["el jueves", "Thursday"],
      ["el viernes", "Friday"], ["el sábado", "Saturday"], ["el domingo", "Sunday"], ["el fin de semana", "the weekend"], ["esta semana", "this week"]
    ],
    forms: [["turno", "shift"], ["jefe", "boss"], ["jefa", "boss (f)"], ["cansada", "tired (f)"], ["lunes", "Monday"], ["martes", "Tuesday"], ["miércoles", "Wednesday"], ["jueves", "Thursday"], ["viernes", "Friday"], ["sábado", "Saturday"], ["domingo", "Sunday"], ["fin", "end"], ["semana", "week"], ["fin de semana", "weekend"], ["esta", "this"], ["de camarero", "as a waiter"], ["de camarera", "as a waitress"], ["camarero", "waiter"], ["camarera", "waitress"], ["experiencia", "experience"], ["el día libre", "the day off"], ["día", "day"], ["de noche", "night"], ["noche", "night"], ["por la tarde", "in the afternoon"], ["por la mañana", "in the morning"], ["por", "by / in"], ["tarde", "afternoon"], ["bar", "bar"], ["un bar", "a bar"], ["trabajar", "to work"], ["empiezas", "you start"], ["terminas", "you finish"], ["genial", "great"]],
    sentences: [
      ["Trabajo en un bar.", "I work in a bar.", "", "I work at a bar."],
      ["¿Dónde trabajas?", "Where do you work?"],
      ["Ella trabaja en un hotel.", "She works in a hotel.", "", "She works at a hotel."],
      ["Busco trabajo.", "I'm looking for work.", "", "I'm looking for a job.|I am looking for work."],
      ["Busco trabajo de camarero.", "I'm looking for work as a waiter.", "Busco trabajo de camarera.", "I'm looking for a job as a waiter."],
      ["Tengo experiencia.", "I have experience."],
      ["Empiezo el lunes.", "I start on Monday.", "", "I start Monday."],
      ["Empiezo a las ocho.", "I start at eight.", "", "I start at eight o'clock."],
      ["Termino a las tres.", "I finish at three.", "", "I finish at three o'clock."],
      ["Hoy tengo el turno de noche.", "Today I have the night shift.", "Hoy tengo turno de noche.", "I have the night shift today."],
      ["Mañana tengo el día libre.", "Tomorrow I have the day off.", "Tengo el día libre mañana.", "I have the day off tomorrow."],
      ["Estoy muy cansado.", "I'm very tired.", "Estoy muy cansada.", "I am very tired.|I'm really tired."],
      ["El jefe es de Madrid.", "The boss is from Madrid."],
      ["La jefa está aquí.", "The boss is here."],
      ["Trabajo el sábado y el domingo.", "I work on Saturday and Sunday.", "", "I work Saturday and Sunday."],
      ["El viernes estoy libre.", "On Friday I'm free.", "Estoy libre el viernes.", "I'm free on Friday.|I'm free Friday."],
      ["¿Trabajas el fin de semana?", "Do you work at the weekend?", "", "Do you work on the weekend?|Do you work on weekends?"],
      ["Trabajamos por la tarde.", "We work in the afternoon.", "", "We work in the evening."],
      ["El martes, el miércoles y el jueves.", "Tuesday, Wednesday and Thursday.", "", "On Tuesday, Wednesday and Thursday."],
      ["Esta semana trabajo mucho.", "This week I'm working a lot.", "Trabajo mucho esta semana.", "I'm working a lot this week.|This week I work a lot."],
      ["Él trabaja por la mañana.", "He works in the morning."],
      ["¿Empiezas mañana?", "Do you start tomorrow?", "", "Are you starting tomorrow?"]
    ],
    story: {
      title: "La entrevista", lines: [
        ["Carmen", "Hola, Sam. ¿Tienes experiencia?", "Hi, Sam. Do you have experience?"],
        ["Sam", "Sí, trabajo en un bar en Nueva Zelanda.", "Yes, I work in a bar in New Zealand."],
        ["Carmen", "¡Qué bien! ¿Puedes trabajar el fin de semana?", "Great! Can you work at the weekend?"],
        ["Sam", "Sí, el sábado y el domingo.", "Yes, Saturday and Sunday."],
        ["Carmen", "Vale. Empiezas el lunes a las ocho.", "OK. You start on Monday at eight."],
        { q: "When does Sam start?", options: ["Monday at eight", "Saturday at ten", "Friday at three"] },
        ["Sam", "¡Genial! ¿A qué hora termino?", "Great! What time do I finish?"],
        ["Carmen", "Terminas a las tres.", "You finish at three."],
        { q: "What time does Sam finish?", options: ["At three", "At eight", "At ten"] }
      ]
    }
  },
  {
    title: "Quedar", subtitle: "Making plans with friends", icon: "🎉",
    tip: {
      title: "Vosotros: you all",
      body: `<p>In Spain, talking to a group uses <b>vosotros</b>. It's used all over Spain, but not in Latin America:</p>
<p><b>¿Queréis</b> tomar algo? = Do you guys want to get a drink?<br><b>¿Podéis</b> venir? = Can you all come?</p>
<p><b>Quedar</b> = to meet up with friends. <b>¿Quedamos?</b> = Shall we meet up?</p>
<p>Want to do something? <b>quiero / quieres</b> + basic verb: <i>¿Quieres salir?</i></p>`
    },
    words: [
      ["¿quedamos?", "shall we meet up?"], ["tomar algo", "to get a drink"], ["salir", "to go out"], ["esta noche", "tonight"],
      ["conmigo", "with me"], ["contigo", "with you"], ["me encanta", "I love (it)"], ["¡qué guay!", "how cool!"],
      ["lo siento", "I'm sorry"], ["no puedo", "I can't"], ["¿por qué no?", "why not?"], ["¡venga!", "come on! / OK then!"],
      ["¿qué haces?", "what are you doing?"], ["nada", "nothing"], ["queréis", "you all want"], ["podéis", "you all can"], ["la fiesta", "the party"]
    ],
    forms: [["quedamos", "we meet up"], ["tomar", "to have (a drink)"], ["guay", "cool"], ["lo", "it"], ["siento", "I feel"], ["encanta", "delights"], ["por qué", "why"], ["haces", "you do"], ["hago", "I do"], ["salimos", "we go out"], ["venir", "to come"], ["vienes", "you come"], ["fiesta", "party"], ["nueve", "nine"], ["ese", "that"], ["venga", "come on"]],
    sentences: [
      ["¿Quieres tomar algo?", "Do you want to get a drink?", "", "Do you want to grab a drink?|Do you want something to drink?"],
      ["¿Queréis tomar algo?", "Do you guys want to get a drink?", "", "Do you all want to get a drink?|Do you want to get a drink?"],
      ["¿Quedamos esta noche?", "Shall we meet up tonight?", "", "Shall we meet tonight?|Are we meeting tonight?"],
      ["¿Quedamos el sábado?", "Shall we meet up on Saturday?", "", "Shall we meet on Saturday?|Shall we meet up Saturday?"],
      ["¿Dónde quedamos?", "Where shall we meet?", "", "Where are we meeting?|Where do we meet?"],
      ["Quedamos en el bar a las nueve.", "Let's meet at the bar at nine.", "", "We're meeting at the bar at nine.|We meet at the bar at nine."],
      ["¿Vienes conmigo?", "Are you coming with me?", "", "Do you come with me?"],
      ["Sí, voy contigo.", "Yes, I'll go with you.", "", "Yes, I'm going with you.|Yes, I'll come with you."],
      ["Esta noche salimos.", "Tonight we're going out.", "Salimos esta noche.", "We're going out tonight."],
      ["Me encanta España.", "I love Spain."],
      ["Me encanta la playa.", "I love the beach."],
      ["¡Qué guay!", "How cool!", "", "Cool!|That's cool!"],
      ["Lo siento, no puedo.", "Sorry, I can't.", "", "I'm sorry, I can't."],
      ["Hoy no puedo, trabajo.", "I can't today, I'm working.", "", "Today I can't, I'm working.|I can't today, I work."],
      ["¿Por qué no?", "Why not?"],
      ["¡Venga, vamos!", "Come on, let's go!", "", "OK, let's go!"],
      ["¿Qué haces el sábado?", "What are you doing on Saturday?", "", "What are you doing Saturday?|What do you do on Saturday?"],
      ["No hago nada.", "I'm not doing anything.", "", "I'm doing nothing.|I don't do anything."],
      ["¿Podéis venir a la fiesta?", "Can you guys come to the party?", "", "Can you all come to the party?|Can you come to the party?"],
      ["Vale, ¿vamos a la playa mañana?", "OK, shall we go to the beach tomorrow?", "", "OK, are we going to the beach tomorrow?"],
      ["¿Quieres salir esta noche?", "Do you want to go out tonight?"],
      ["Me encanta la fiesta, pero estoy cansado.", "I love the party, but I'm tired.", "Me encanta la fiesta, pero estoy cansada."]
    ],
    story: {
      title: "El plan", lines: [
        ["Lucía", "¡Hola, Sam! ¿Qué haces esta noche?", "Hi, Sam! What are you doing tonight?"],
        ["Sam", "Nada. ¿Por qué?", "Nothing. Why?"],
        ["Lucía", "¿Quieres tomar algo con Marco y conmigo?", "Do you want to get a drink with Marco and me?"],
        { q: "Who is Lucía inviting Sam to drink with?", options: ["Marco and Lucía", "Only Marco", "Carmen"] },
        ["Sam", "¡Vale! ¿Dónde quedamos?", "OK! Where shall we meet?"],
        ["Lucía", "En el bar de la playa, a las nueve.", "At the beach bar, at nine."],
        ["Sam", "¡Qué guay! Me encanta ese bar.", "How cool! I love that bar."],
        ["Lucía", "¡Venga, hasta luego!", "OK then, see you later!"],
        { q: "Where and when are they meeting?", options: ["The beach bar at nine", "The hotel at ten", "The station at three"] }
      ]
    }
  }
];
