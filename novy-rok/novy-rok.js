/* The New Year page speaks the language of the e-mail that led here (?lang=), Slovak otherwise. One video plays at a time. */
(function () {
  var T = {
    "cs": [
      "Všechno nejlepší do roku 2027",
      "Tři krátká videa o předsevzetí, které si mnozí z nás přenášejí z roku na rok. Videa jsou ve slovenštině.",
      "Sledovat @bytyp6 na Instagramu",
      "Ilustrační vizualizace",
      "Rodina",
      "V dětském pokoji u rodičů",
      "Spolubydlící"
    ],
    "en": [
      "All the best for 2027",
      "Three short videos about a resolution many of us carry over from year to year. The videos are in Slovak.",
      "Follow @bytyp6 on Instagram",
      "Illustrative visualisation",
      "A family",
      "Still at the parents’ place",
      "Flatmates"
    ],
    "de": [
      "Alles Gute für 2027",
      "Drei kurze Videos über einen Vorsatz, den viele von uns von Jahr zu Jahr mitnehmen. Die Videos sind auf Slowakisch.",
      "@bytyp6 auf Instagram folgen",
      "Illustrative Visualisierung",
      "Eine Familie",
      "Noch bei den Eltern",
      "Mitbewohner"
    ],
    "uk": [
      "Усього найкращого у 2027 році",
      "Три короткі відео про обіцянку, яку багато хто з нас переносить із року в рік. Відео словацькою мовою.",
      "Стежити за @bytyp6 в Instagram",
      "Ілюстративна візуалізація",
      "Родина",
      "Ще у батьків",
      "Співмешканці"
    ]
  };
  var lang = new URLSearchParams(location.search).get('lang');
  if (T[lang]) {
    document.documentElement.lang = lang;
    document.title = 'P6 · ' + T[lang][0];
    document.querySelectorAll('[data-t]').forEach(function (el) { el.textContent = T[lang][Number(el.dataset.t)]; });
  }
  var videos = document.querySelectorAll('video');
  videos.forEach(function (v) {
    v.addEventListener('play', function () { videos.forEach(function (o) { if (o !== v) o.pause(); }); });
  });
})();
