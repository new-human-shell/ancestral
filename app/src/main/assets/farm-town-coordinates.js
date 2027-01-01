/* Approximate public map anchors [north latitude, east longitude]. North stays
   up even when spacing is compressed to fit a few blocks. These are district
   centers for groups of stops, not navigation or residential coordinates.
   Sources: municipal/airport maps (using FarmTowns' IATA codes), university
   campus maps, public venue listings and the corresponding landmark maps.
   CLT and SAN serve two destinations each. Neither is a second local airport. */
'use strict';
window.FarmTownCoordinates={
  edmonton:{airport:[53.310,-113.579],ualberta:[53.523,-113.526],edmonton:[53.526,-113.523],
    'ualberta-cab':[53.526,-113.526],'ualberta-legislature':[53.533,-113.507],'ualberta-churchill':[53.544,-113.490],
    'campus-snow':[53.527,-113.527],'campus-shelves':[53.526,-113.525]},
  santabarbara:{airport:[34.426,-119.841],'iv-street':[34.412,-119.856],'iv-abrego':[34.417,-119.860],
    'iv-plaza':[34.413,-119.856],'iv-coast':[34.409,-119.860],'iv-labyrinth':[34.407,-119.872],
    'cep-court':[34.413,-119.845],santabarbara:[34.414,-119.849],'campus-courtyard':[34.414,-119.846],'campus-tide':[34.408,-119.844]},
  escondido:{airport:[32.734,-117.190],escondido:[33.119,-117.087],'cherokee-plaza':[33.158,-117.100],'safari-park':[33.097,-116.996]},
  austin:{airport:[30.195,-97.670],town:[30.439,-97.620],panera:[30.468,-97.596],ihop:[30.466,-97.595],
    cowboys:[30.466,-97.601],heb:[30.449,-97.592],bbq:[30.449,-97.592]},
  boone:{airport:[35.214,-80.943],boone:[36.214,-81.682],'boone-walker':[36.213,-81.684],'boone-garwood':[36.212,-81.682]},
  charlotte:{airport:[35.214,-80.943],oakhurst:[35.191,-80.780],carolina:[34.925,-80.743]},
  wilmington:{wrightsville:[34.209,-77.796],airport:[34.271,-77.903],'food-downtown':[34.236,-77.948],'food-riverwalk':[34.236,-77.952],
    nhrmc:[34.203,-77.926],teeter:[34.19669,-77.89051],'food-mall':[34.213,-77.906],'food-pine-valley':[34.176,-77.894],'food-row':[34.207,-77.887],
    'winter-park':[34.212,-77.882],'roland-grise':[34.206,-77.890],hoggard:[34.201,-77.893]},
  losangeles:{airport:[33.943,-118.407],'losangeles-street':[34.118,-118.300],'losangeles-monterey':[34.062,-118.134],'losangeles-elac':[34.041,-118.149]},
  seattle:{airport:[47.450,-122.311],'seattle-street':[47.609,-122.342]},
  waterloo:{airport:[43.461,-80.379],'waterloo-campus':[43.477,-80.555]},
  newyork:{airport:[40.641,-73.778],'newyork-street':[40.754,-73.985],trading:[40.707,-74.011],'exchange-street':[40.707,-74.011]},
  london:{airport:[51.478,-0.461],'london-street':[51.500,-0.126],'london-river':[51.503,-0.119],'london-city':[51.514,-0.090]},
  paris:{airport:[49.010,2.548],'paris-street':[48.868,2.304],'paris-river':[48.857,2.342]},
  pyongyang:{airport:[39.224,125.670],'pyongyang-square':[39.020,125.753],'pyongyang-mansu':[39.032,125.754],
    'pyongyang-palace':[39.064,125.789]},
  seoul:{airport:[37.460,126.441],'seoul-river':[37.529,126.934],'seoul-concert':[37.515,127.073]},
  hyderabad:{airport:[17.230,78.432],'hyderabad-street':[17.361,78.475],'hyderabad-fish':[17.342,78.421]},
  changchun:{airport:[43.996,125.685],'changchun-city':[43.871,125.290],'changchun-park':[43.783,125.458]},
  shanghai:{airport:[31.143,121.805],'shanghai-bund':[31.240,121.490],'shanghai-garden':[31.229,121.488]},
  fujian:{airport:[24.544,118.128],'fujian-coast':[24.455,118.073]},
  yunnan:{airport:[25.099,102.927],'yunnan-city':[25.049,102.703],'yunnan-stone':[24.820,103.325],'yunnan-hills':[23.100,102.750]},
  beijing:{airport:[40.073,116.598],'beijing-square':[39.904,116.397],'beijing-palace':[39.917,116.397],'beijing-park':[39.882,116.407]},
  saltlake:{airport:[40.789,-111.978],'saltlake-street':[40.761,-111.891]},
  pasadena:{airport:[34.201,-118.359],'pasadena-street':[34.146,-118.165]},
  woodstock:{airport:[38.953,-77.456],'woodstock-street':[38.882,-78.505]},
  rockyriver:{airport:[41.412,-81.850],'rockyriver-street':[41.480,-81.825]},
  chapel:{airport:[35.878,-78.787],'chapel-street':[35.914,-79.056],'chapel-campus':[35.910,-79.048]},
  greenville:{airport:[35.635,-77.385],'greenville-street':[35.613,-77.371],'greenville-campus':[35.607,-77.365]},
  carlsbad:{airport:[32.734,-117.190]},
  lajolla:{airport:[32.734,-117.190],'la-jolla-nobel':[32.868,-117.231],'la-jolla-bluff':[32.946,-117.240]},
  sandiego:{airport:[32.734,-117.190],'san-diego-city':[32.721,-117.173],'san-diego-zoo':[32.736,-117.151]}
};
