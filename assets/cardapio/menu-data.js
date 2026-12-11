/*
 * The Unbound House Café — menu data for /cardapio (QR menu).
 *
 * HOW TO EDIT
 * - This is the single source for the QR menu. Edit the text between quotes.
 * - Each section has: numeral, title (English), subtitle (Portuguese),
 *   nav (short label for the category chips), an optional subsection,
 *   a list of items and an optional note.
 * - Each item has: name, price, detail (optional), en / pt descriptions.
 *   `detail` can be a plain text (shown in both languages) or
 *   { en: "...", pt: "..." } if you want it to switch with the language.
 * - Items with a photo also have `photo` (file name in /assets/menu, without
 *   "-720.webp"), `size` (pixels of the 720 file), `focus` (which part of the
 *   photo stays visible, as CSS object-position) and `alt` (photo description).
 *   `tag` adds a small seasonal label.
 * - Remove the `photo` line and the item becomes a text-only row.
 */
window.UNBOUND_MENU = [
  {
    id: 'hot-coffees',
    numeral: 'I',
    title: 'Signature Hot Coffees',
    subtitle: 'Cafés quentes tradicionais',
    nav: { en: 'Hot Coffees', pt: 'Cafés Quentes' },
    subsection: { title: 'Traditional & Signature Coffee', subtitle: 'Tradicionais e especiais' },
    items: [
      {
        name: 'Ristretto',
        price: 'R$ 7,00',
        detail: '35 ml',
        en: 'The Italian short shot: maximum intensity and body in a concentrated extraction.',
        pt: 'O curto italiano: máxima intensidade e corpo em uma extração concentrada.'
      },
      {
        name: 'Doppio',
        price: 'R$ 12,00',
        detail: '70 ml',
        en: 'Double shot of espresso for those seeking energy and complexity.',
        pt: 'Dose dupla de espresso para quem busca energia e complexidade.'
      },
      {
        name: 'Macchiato',
        price: 'R$ 12,00',
        detail: '70 ml',
        en: 'The balance of a double espresso “stained” with a cloud of milk foam.',
        pt: 'O equilíbrio do espresso duplo “manchado” com uma nuvem de espuma de leite.'
      },
      {
        name: 'Australian Cappuccino',
        price: 'R$ 15,00',
        detail: '200 ml',
        en: 'Silky microfoam over double espresso with a dust of cocoa.',
        pt: 'Microespuma sedosa sobre espresso duplo, finalizada com cacau em pó.'
      },
      {
        name: 'Mocha',
        price: 'R$ 18,00',
        detail: '200 ml',
        en: 'The perfect fusion of espresso, creamy milk, and premium chocolate ganache.',
        pt: 'A fusão perfeita entre espresso, leite cremoso e ganache de chocolate nobre.'
      },
      {
        name: 'Caramel Macchiato',
        price: 'R$ 18,00',
        detail: '200 ml',
        en: 'Steamed milk, vanilla, and espresso, finished with a rich caramel drizzle.',
        pt: 'Leite vaporizado, baunilha e espresso, finalizados com generosa calda de caramelo.'
      },
      {
        name: 'Hot Chocolate',
        price: 'R$ 18,00',
        detail: '200 ml',
        en: 'European-style dense chocolate topped with house-made vanilla whipped cream.',
        pt: 'Receita europeia densa com chantilly artesanal de baunilha.'
      }
    ],
    note: {
      en: 'Plant-based upgrade · oat milk (barista edition): + R$ 3,00',
      pt: 'Leite de aveia barista: + R$ 3,00'
    }
  },

  {
    id: 'iced-coffee',
    numeral: 'II',
    title: 'Iced Coffee Bar',
    subtitle: 'Refresco e cafeína em sintonia',
    nav: { en: 'Iced', pt: 'Gelados' },
    subsection: { title: 'Iced Coffee & Botanical Fruit', subtitle: 'Cafés gelados e refrescos' },
    items: [
      {
        name: 'Iced Vanilla Latte',
        price: 'R$ 20,00',
        detail: '360 ml',
        en: 'Espresso over ice and fresh milk, flavored with natural vanilla bean.',
        pt: 'Espresso sobre gelo e leite fresco, aromatizado com fava de baunilha.'
      },
      {
        name: 'Iced Caramel Macchiato',
        price: 'R$ 22,00',
        detail: '360 ml',
        en: 'Chilled layers of fresh milk, espresso, and handcrafted caramel.',
        pt: 'Camadas geladas de leite fresco, espresso e caramelo artesanal.'
      },
      {
        name: 'Iced Mocha',
        price: 'R$ 22,00',
        detail: '360 ml',
        en: 'Premium chocolate and espresso in a refreshing and bold iced version.',
        pt: 'Chocolate nobre e espresso em uma versão refrescante e vigorosa.'
      },
      {
        name: 'Pink Lemonade',
        price: 'R$ 15,00',
        detail: '360 ml',
        en: 'Handcrafted lemon syrup made with freshly squeezed lemons and a floral-fruity touch of house red berries.',
        pt: 'Xarope de limão artesanal feito com limões frescos espremidos e o toque floral-frutado das frutas vermelhas da casa.'
      }
    ],
    note: {
      en: 'Plant-based upgrade · oat milk (barista edition): + R$ 3,00',
      pt: 'Leite de aveia barista: + R$ 3,00'
    }
  },

  {
    id: 'bakery-sweets',
    numeral: 'III',
    title: 'Bakery & Sweets',
    subtitle: 'Bolos, sobremesas e doces da casa',
    nav: { en: 'Sweets', pt: 'Doces' },
    subsection: { title: 'House-Made Desserts', subtitle: 'Feitos na casa' },
    items: [
      {
        name: 'Brookie',
        price: 'R$ 20,00',
        detail: 'Brownie com Camada de Cookie',
        en: 'A decadent combination of two classics: a rich, fudgy brownie layered with a golden, soft-baked cookie, served with a smooth chocolate sauce for the perfect finishing touch.',
        pt: 'Uma combinação irresistível de dois clássicos: brownie intenso e macio, coberto por uma camada de cookie dourada e delicada, servido com uma calda cremosa de chocolate para finalizar essa experiência.',
        photo: 'brookie',
        size: [720, 960],
        focus: '42% 88%',
        alt: {
          en: 'Brookie on a cream plate with a small white jug of chocolate sauce, terracotta banquette behind',
          pt: 'Brookie em prato claro com uma jarrinha branca de calda de chocolate, banco terracota ao fundo'
        }
      },
      {
        name: 'Apple Pie Tart',
        price: 'R$ 15,00',
        detail: 'Tortinha de Maçã com Canela — Servida com uma bola de sorvete',
        en: 'A delicate, golden-baked apple tart filled with tender cinnamon-spiced apples, served warm with a scoop of creamy ice cream for a comforting yet refined dessert experience.',
        pt: 'Uma delicada tortinha de maçã, assada até atingir uma textura dourada e crocante, recheada com maçãs macias e levemente especiadas com canela. Servida quentinha com uma bola de sorvete cremoso, em uma combinação clássica e irresistível.',
        photo: 'apple-pie',
        size: [720, 960],
        focus: '50% 78%',
        alt: {
          en: 'Apple tart topped with a scoop of ice cream and caramel drizzle on a sage plate',
          pt: 'Tortinha de maçã com uma bola de sorvete e fios de caramelo em prato verde-claro'
        }
      },
      {
        name: 'Carrot Muffin',
        price: 'R$ 15,00',
        detail: 'Muffin de Cenoura — Porção individual',
        en: 'A soft individual carrot cake, baked to perfection and finished with a delicate chocolate drizzle, bringing a special touch to an irresistible classic.',
        pt: 'Um bolo de cenoura individual e macio, assado no ponto perfeito e finalizado com uma decoração de calda de chocolate, trazendo um toque especial a um clássico irresistível.',
        photo: 'muffin-cenoura',
        size: [720, 960],
        focus: '50% 72%',
        alt: {
          en: 'Carrot muffin covered in chocolate sauce and chocolate sprinkles',
          pt: 'Muffin de cenoura coberto com calda de chocolate e granulado'
        }
      },
      {
        name: 'Chocolate Muffin',
        price: 'R$ 15,00',
        detail: 'Muffin de Chocolate Meio Amargo',
        en: 'A rich and moist dark chocolate muffin, topped with our homemade 50% cocoa chocolate sauce and finished with chocolate shavings. A treat made for true chocolate lovers!',
        pt: 'Um muffin macio e intenso de chocolate meio amargo, coberto com nossa calda de chocolate 50% cacau e finalizado com raspas de chocolate. Uma verdadeira tentação para os amantes de chocolate!',
        photo: 'muffin-chocolate',
        size: [720, 960],
        focus: '50% 80%',
        alt: {
          en: 'Dark chocolate muffin with glossy chocolate sauce on a cream plate',
          pt: 'Muffin de chocolate meio amargo com calda brilhante em prato claro'
        }
      },
      {
        name: 'Red Berries Cheesecake',
        price: 'R$ 34,90',
        detail: 'Cheesecake de Frutas Vermelhas',
        en: 'A delicious and creamy cheesecake topped with our red berry compote, fresh strawberries, blackberries and blueberries. A perfect combination of sweetness and fruity freshness in every bite!',
        pt: 'Um delicioso cheesecake cremoso, coberto com nossa compota de frutas vermelhas, morangos frescos, amoras e mirtilos. Uma combinação perfeita de sabores e frescor a cada mordida!',
        photo: 'cheesecake-frutas-vermelhas',
        size: [720, 1267],
        focus: '50% 86%',
        alt: {
          en: 'Cheesecake with red berry compote, strawberries, blackberry and blueberries, against the green wall of the café',
          pt: 'Cheesecake com compota de frutas vermelhas, morangos, amora e mirtilos, com a parede verde do café ao fundo'
        }
      },
      {
        name: 'Biscoff Cheesecake',
        price: 'R$ 34,90',
        detail: 'Cheesecake Biscoff',
        en: 'A creamy cheesecake with delicious dulce de leche, crunchy Biscoff cookies and chopped walnuts. An irresistible combination of sweetness and crunch!',
        pt: 'Um cheesecake cremoso com delicioso doce de leite, biscoitos Biscoff crocantes e nozes picadas. Uma combinação irresistível de cremosidade, sabor e crocância!',
        photo: 'cheesecake-biscoff',
        size: [720, 1280],
        focus: '50% 94%',
        alt: {
          en: 'Cheesecake covered in dulce de leche and chopped walnuts, topped with a Biscoff cookie',
          pt: 'Cheesecake coberto com doce de leite e nozes picadas, com um biscoito Biscoff por cima'
        }
      },
      {
        name: 'Coconut Cheesecake',
        price: 'R$ 34,90',
        detail: 'Cheesecake de Coco',
        en: 'A smooth and creamy cheesecake with the delicate, tropical sweetness of coconut in every bite. A light and comforting dessert, perfect alongside your coffee.',
        pt: 'Um cheesecake cremoso e aveludado, com a doçura delicada e tropical do coco em cada mordida. Uma sobremesa leve e reconfortante, perfeita para acompanhar o seu café.',
        photo: 'cheesecake-coco-p',
        size: [720, 960],
        focus: '50% 60%',
        alt: {
          en: 'Coconut cheesecake with shredded coconut on a sage plate, on a round wooden table',
          pt: 'Cheesecake de coco com coco ralado em prato verde-claro, sobre mesa redonda de madeira'
        }
      },
      {
        name: 'The Unbound Cookie — Christmas Edition',
        price: 'R$ 2,50',
        detail: 'Edição de Natal — R$ 2,50 a unidade · 4 unidades por R$ 9,00',
        en: 'Our signature cookie combines nutty brown butter, white and whole wheat flours, and an exclusive blend of spices: cinnamon, ginger, cloves, nutmeg, and cardamom. Rustic, buttery, and perfectly crafted to accompany your coffee.',
        pt: 'Nosso cookie autoral une manteiga noisette, farinhas branca e integral e um mix exclusivo de especiarias (canela, gengibre, cravo, noz-moscada e cardamomo). Rústico, amanteigado e perfeito para acompanhar o seu café.',
        photo: 'cookie-natal',
        size: [720, 887],
        focus: '50% 40%',
        tag: { en: 'Christmas Edition', pt: 'Edição de Natal' },
        alt: {
          en: 'Hand holding a gingerbread-man spiced cookie with white icing and red buttons',
          pt: 'Mão segurando um cookie de especiarias em formato de boneco, com glacê branco e botões vermelhos'
        }
      },
      {
        name: 'Buckeye Sweet',
        price: 'R$ 6,00',
        detail: '1 Piece',
        en: 'Inspired by the Ohio classic. Freshly made peanut butter blended with creamy butter, vanilla extract, and powdered sugar. Each piece is hand-rolled and partially dipped in premium tempered chocolate.',
        pt: 'Inspirado no clássico de Ohio. Pasta de amendoim fresca com manteiga cremosa, baunilha e açúcar impalpável. Cada unidade é moldada à mão e banhada parcialmente em chocolate nobre.',
        photo: 'buckeye',
        size: [720, 960],
        focus: '50% 40%',
        alt: {
          en: 'Peanut butter ball on a toothpick being dipped in melted chocolate',
          pt: 'Bolinha de pasta de amendoim no palito sendo banhada em chocolate derretido'
        }
      },
      {
        name: 'Raindrop Beignets',
        price: 'R$ 7,00',
        detail: 'Bolinhos de Chuva — Porção com 6 unidades',
        en: 'A nostalgic taste of childhood with a pastry-chef touch. Golden, fluffy Brazilian fritters studded with sweet banana pieces, dusted with cinnamon sugar and served with a side of creamy dulce de leche (doce de leite) dipping sauce.',
        pt: 'A afetividade da infância com um toque de confeitaria. Bolinhos dourados e macios, enriquecidos com pedacinhos de banana madura. Polvilhados com açúcar e canela, e acompanhados por um potinho de calda artesanal de doce de leite cremoso.',
        photo: 'raindrop-beignets',
        size: [720, 960],
        focus: '55% 74%',
        alt: {
          en: 'Cinnamon-sugar Brazilian fritters in a white ramekin next to a cup of dulce de leche with The Unbound House label',
          pt: 'Bolinhos de chuva com açúcar e canela num ramequim branco, ao lado do potinho de doce de leite com o selo The Unbound House'
        }
      }
    ],
    note: {
      en: 'Please ask our team about daily availability.',
      pt: 'Consulte a equipe sobre a disponibilidade do dia.'
    }
  },

  {
    id: 'savory',
    numeral: 'IV',
    title: 'The Savory Side',
    subtitle: 'O Lado Salgado',
    nav: { en: 'Savory', pt: 'Salgados' },
    items: [
      {
        name: 'Tuna Melt',
        price: 'R$ 19,99',
        detail: 'Sanduíche Quente de Atum com Queijo Derretido',
        en: 'A warm, savory sandwich filled with a flavorful tuna blend and topped with perfectly melted cheese, creating a comforting combination with a golden, toasted finish.',
        pt: 'Um sanduíche quente e saboroso, recheado com uma deliciosa mistura de atum e coberto com queijo derretido, proporcionando uma combinação irresistível com um toque dourado e crocante.'
      },
      {
        name: 'Chicken Sandwich',
        price: 'R$ 22,00',
        detail: 'Sanduíche de Frango — Requeijão, tomate seco, manjericão e rúcula',
        en: 'A delicious sandwich filled with tender chicken, creamy Brazilian-style cheese spread, sun-dried tomatoes, fresh basil, and arugula. A balanced blend of creamy textures and vibrant flavors in every bite.',
        pt: 'Um delicioso sanduíche recheado com frango, requeijão cremoso, tomate seco, manjericão fresco e rúcula. Uma combinação equilibrada de texturas cremosas e sabores marcantes a cada mordida.'
      }
    ]
  },

  {
    id: 'focaccia',
    numeral: 'V',
    title: 'Focaccia',
    subtitle: 'Massas de longa fermentação',
    nav: { en: 'Focaccia', pt: 'Focaccia' },
    items: [
      {
        name: 'Creamy Chicken & Leek Focaccia',
        price: 'R$ 23,00',
        en: 'Dough fermented for 24 hours, filled with mozzarella and shredded chicken, then topped with creamy Brazilian cheese spread and leeks.',
        pt: 'Massa de longa fermentação (24h) recheada com base de muçarela e frango desfiado. Finalizada com requeijão cremoso e alho-poró.',
        photo: 'focaccia-frango',
        size: [720, 1280],
        focus: '50% 62%',
        alt: {
          en: 'Focaccia topped with creamy shredded chicken and leeks, held on a plate inside the café',
          pt: 'Focaccia coberta com frango cremoso e alho-poró, servida em um prato no salão do café'
        }
      },
      {
        name: 'Calabresa & Chimichurri Focaccia',
        price: 'R$ 20,00',
        en: 'Slow-fermented dough with a soft interior and a crispy crust, topped with our tomato sauce, mozzarella, Brazilian calabresa sausage, and smoky chimichurri.',
        pt: 'Massa de longa fermentação, macia por dentro e com casca crocante, molho da casa, muçarela, calabresa e chimichurri defumado.',
        photo: 'focaccia-calabresa',
        size: [720, 1275],
        focus: '50% 60%',
        alt: {
          en: 'Focaccia with melted mozzarella and slices of calabresa sausage, held on a plate inside the café',
          pt: 'Focaccia com muçarela derretida e fatias de calabresa, servida em um prato no salão do café'
        }
      },
      {
        name: 'Margherita Focaccia',
        price: 'R$ 18,00',
        en: 'Our 24-hour slow-fermented dough, soft on the inside with a crispy crust. Topped with artisanal tomato sauce, mozzarella cheese, Italian tomato slices, and fresh basil leaves.',
        pt: 'Massa de longa fermentação (24h), leve e crocante, com molho artesanal, muçarela, tomate italiano e manjericão fresco.',
        photo: 'focaccia-margherita',
        size: [720, 1280],
        focus: '50% 52%',
        alt: {
          en: 'Margherita focaccia with tomato slices and fresh basil leaves, held on a plate inside the café',
          pt: 'Focaccia margherita com rodelas de tomate e folhas de manjericão fresco, servida em um prato no salão do café'
        }
      }
    ]
  }
];
