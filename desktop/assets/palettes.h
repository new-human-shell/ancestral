/* Color names and values from the original Android avatar palettes. */
struct Swatch { const char *name, *hex; };
static const struct Swatch palette_skin[] = {
    {"Porcelain", "#f7d4bf"},
    {"Fair peach", "#f3c5a6"},
    {"Ivory", "#eec69a"},
    {"Warm fair", "#efbd84"},
    {"Rose beige", "#e4b092"},
    {"Golden beige", "#dca874"},
    {"Sand", "#d7ad88"},
    {"Olive", "#c49e72"},
    {"Warm tan", "#cf9667"},
    {"Honey", "#bf8c5b"},
    {"Copper", "#b97950"},
    {"Bronze", "#a97049"},
    {"Caramel", "#b77c57"},
    {"Amber brown", "#a46a4d"},
    {"Umber", "#8c5138"},
    {"Deep bronze", "#80513d"},
    {"Chestnut", "#714835"},
    {"Mahogany", "#603e35"},
    {"Espresso", "#4e362e"},
    {"Deep cool", "#46343a"},
    {NULL,NULL}
};
static const struct Swatch palette_hairColor[] = {
    {"Ink", "#25252f"},
    {"Soft black", "#34313e"},
    {"Dark brown", "#49352d"},
    {"Chestnut", "#694033"},
    {"Chocolate", "#85543b"},
    {"Auburn", "#964b38"},
    {"Copper", "#bd6f3e"},
    {"Straw", "#d6a451"},
    {"Honey blonde", "#e6c77e"},
    {"Ash blonde", "#b9ab8c"},
    {"Silver", "#b6b9b8"},
    {"White", "#e7e2d5"},
    {"Rose", "#bc657b"},
    {"Plum", "#856a9f"},
    {"Sea green", "#477e75"},
    {"Blue", "#557ba2"},
    {NULL,NULL}
};
static const struct Swatch palette_eyes[] = {
    {"Dark brown", "#543d32"},
    {"Brown", "#89613e"},
    {"Hazel", "#8c7b44"},
    {"Green", "#54866a"},
    {"Blue", "#4c82ac"},
    {"Gray", "#798e99"},
    {"Violet", "#817096"},
    {"Black", "#333039"},
    {NULL,NULL}
};
static const struct Swatch palette_shirtColor[] = {
    {"Cream", "#e9d5a7"},
    {"White", "#ece7dc"},
    {"Charcoal", "#434452"},
    {"Denim", "#536e9b"},
    {"Sky", "#75a9b2"},
    {"Teal", "#477e75"},
    {"Forest", "#496d4a"},
    {"Moss", "#7a9456"},
    {"Olive", "#92945d"},
    {"Mustard", "#d3aa52"},
    {"Ochre", "#af8054"},
    {"Clay", "#b76a4f"},
    {"Brick", "#af4d45"},
    {"Rose", "#bc7187"},
    {"Lavender", "#927ba9"},
    {"Plum", "#695578"},
    {"Navy", "#344d76"},
    {"Chocolate", "#69483c"},
    {"Stone", "#98938a"},
    {"Black", "#2b2c35"},
    {NULL,NULL}
};
#define palette_pantsColor palette_shirtColor
#define palette_hatColor palette_shirtColor
#define palette_glassesColor palette_shirtColor
#define palette_shoeColor palette_shirtColor
static const struct Swatch palette_background[] = {
    {"Orchard", "#a9c790"},
    {"Peach", "#ebbe88"},
    {"Pond", "#abcecd"},
    {"Parchment", "#d8bea5"},
    {"Wheat", "#ded399"},
    {"Lavender", "#c0b3d2"},
    {"Meadow", "#bcce9a"},
    {"Clay", "#d4b895"},
    {NULL,NULL}
};
