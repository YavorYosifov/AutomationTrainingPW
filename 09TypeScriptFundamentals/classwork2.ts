const text = {
 "glossary": {
   "title": "example glossary",
   "GlossDiv": {
     "title": "S",
     "GlossList": {
       "GlossEntry": {
         "ID": "SGML",
         "SortAs": "SGML",
         "GlossTerm": "Standard Generalized Markup Language",
         "Acronym": "SGML",
         "Abbrev": "ISO 8879:1986",
         "GlossDef": {
           "para": "A meta-markup language, used to create markup languages such as DocBook.",
           "GlossSeeAlso": ["GML", "XML"]
         },
         "GlossSee": "markup"
       }
     }
   }
 }
}

console.log("Starting Parse Text:");
console.log ("Text to parse is ${text}");
//parseText(text); uncomment to test


function parseText(text: string){
try {
  const data = JSON.parse(text);
  console.log(data.title);
} catch (error) {
  if (error instanceof SyntaxError) {
    console.error(`Invalid JSON: ${error.message} 
      Call stack ${error.stack}`);
  } else {
    throw error;          // not ours: rethrow
  }
} finally {
  console.log('Parsing finished');
}
};

