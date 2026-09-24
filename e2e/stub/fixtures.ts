/**
 * Fixtures recorded from the live public CMS on 2026-09-24, for the Android
 * delivery context (platform=android, market=MX, audience=guest,
 * appVersion=2.4.0).
 *
 * They are recorded rather than invented so the stub serves the real contract
 * shape - block types, channel arrays, alert triggers, nested destinations -
 * and a journey that passes against the stub is exercising the same structures
 * the application meets in production.
 *
 * Payload's internal editorial metadata has been stripped (`_status`,
 * `editorialStatus`, timezone fields, the generated image size matrix). None of
 * it is read by the application, and leaving it in would have made these files
 * several times larger for no coverage.
 *
 * To re-record after a contract change:
 *   npm run e2e:record
 */

export const bootstrapFixture = {
  "alerts": [
    {
      "actions": [
        {
          "href": "/legal/privacy_policy",
          "label": "Ir a google"
        },
        {
          "href": "/menu",
          "label": "Ir a menú"
        }
      ],
      "dismissible": true,
      "frequency": {
        "type": "always",
        "cooldownHours": 24
      },
      "id": "6a5a9603de94bce2344e60ed",
      "image": {
        "id": "6a584598fdddc1612f73e7cc",
        "url": "https://d2y8b8r86vndtb.cloudfront.net/image-hero1-6.webp",
        "alt": "Straight metallic shapes with a blue gradient",
        "mimeType": "image/webp",
        "width": 3200,
        "height": 1800
      },
      "message": "Hoy tenemos un compromiso de aviso de cierre",
      "pageSlugs": [],
      "placement": "topBar",
      "priority": 100,
      "revision": "2026-07-17T21:26:07.675Z",
      "title": "Aviso de cierre",
      "trigger": {
        "type": "load",
        "delayMs": 3000,
        "scrollPercent": 30
      }
    }
  ],
  "experience": {
    "name": "Casa Maíz default experience",
    "key": "default",
    "priority": 10,
    "layout": "editorial",
    "visibleModules": [
      "hero",
      "menu",
      "promotions",
      "storeLocator"
    ],
    "labels": [
      {
        "key": "order",
        "value": "Ordenar",
        "id": "6a58459a7c2a72250105ee73"
      },
      {
        "key": "reserve",
        "value": "Reservar",
        "id": "6a58459a7c2a72250105ee74"
      }
    ],
    "navigation": {
      "name": "Main navigation",
      "key": "main",
      "items": [
        {
          "label": "Inicio",
          "destination": {
            "label": "Home",
            "key": "home",
            "path": "/",
            "iosPath": "/",
            "androidPath": "/",
            "platforms": [
              "web",
              "ios",
              "android"
            ],
            "id": "6a584598fdddc1612f73e7d0"
          },
          "highlighted": false,
          "id": "6a5845997c2a72250105ee6f"
        },
        {
          "label": "Menú",
          "destination": {
            "label": "Menu",
            "key": "menu",
            "path": "/menu",
            "iosPath": "/menu",
            "androidPath": "/menu",
            "platforms": [
              "web",
              "ios",
              "android"
            ],
            "id": "6a584598fdddc1612f73e7d1"
          },
          "icon": "menu",
          "highlighted": false,
          "id": "6a5845997c2a72250105ee70"
        },
        {
          "label": "Reservar",
          "destination": {
            "label": "Reservations",
            "key": "reservations",
            "path": "/reservas",
            "iosPath": "/reservas",
            "androidPath": "/reservas",
            "platforms": [
              "web",
              "ios",
              "android"
            ],
            "id": "6a584598fdddc1612f73e7d2"
          },
          "highlighted": true,
          "id": "6a5845997c2a72250105ee71"
        },
        {
          "label": "Privacidad",
          "destination": {
            "label": "Privacy",
            "key": "privacy",
            "path": "/legal/privacy_policy",
            "iosPath": "/legal/privacy_policy",
            "androidPath": "/legal/privacy_policy",
            "platforms": [
              "web",
              "ios",
              "android"
            ],
            "id": "6a584598fdddc1612f73e7d3"
          },
          "icon": "info",
          "highlighted": false,
          "id": "6a5845997c2a72250105ee72"
        }
      ],
      "audience": {
        "platforms": [
          "web",
          "ios",
          "android"
        ],
        "authenticationStates": [],
        "timezone": "America/Mexico_City",
        "startsAt_tz": "America/Mexico_City",
        "endsAt_tz": "America/Mexico_City"
      },
      "id": "6a584599fdddc1612f73e7f6"
    },
    "visualDefaults": {
      "accent": "#ef4938",
      "density": "generous"
    },
    "audience": {
      "platforms": [
        "web",
        "ios",
        "android"
      ],
      "markets": [
        "MX"
      ],
      "authenticationStates": [],
      "timezone": "America/Mexico_City",
      "startsAt_tz": "America/Mexico_City",
      "endsAt_tz": "America/Mexico_City"
    },
    "id": "6a58459afdddc1612f73e7ff"
  },
  "featureFlags": {
    "show_rewards_module": false,
    "enable_new_home": true,
    "show_reorder": false,
    "show_store_locator_banner": true
  },
  "navigation": {
    "id": "6a584599fdddc1612f73e7f6",
    "key": "main",
    "name": "Main navigation",
    "items": [
      {
        "label": "Inicio",
        "highlighted": false,
        "destination": {
          "key": "home",
          "label": "Home",
          "path": "/",
          "supportedPlatforms": [
            "web",
            "ios",
            "android"
          ]
        }
      },
      {
        "label": "Menú",
        "icon": "menu",
        "highlighted": false,
        "destination": {
          "key": "menu",
          "label": "Menu",
          "path": "/menu",
          "supportedPlatforms": [
            "web",
            "ios",
            "android"
          ]
        }
      },
      {
        "label": "Reservar",
        "highlighted": true,
        "destination": {
          "key": "reservations",
          "label": "Reservations",
          "path": "/reservas",
          "supportedPlatforms": [
            "web",
            "ios",
            "android"
          ]
        }
      },
      {
        "label": "Privacidad",
        "icon": "info",
        "highlighted": false,
        "destination": {
          "key": "privacy",
          "label": "Privacy",
          "path": "/legal/privacy_policy",
          "supportedPlatforms": [
            "web",
            "ios",
            "android"
          ]
        }
      }
    ]
  },
  "operationalControls": {
    "name": "Normal operations",
    "priority": 10,
    "mode": "notice",
    "bannerMessage": "Hoy cerramos cocina a las 22:30.",
    "appUpdate": {
      "policy": "recommended",
      "minimumVersion": "1.5.0",
      "recommendedVersion": "2.4.0",
      "message": "Actualiza para disfrutar el nuevo menú y reservas."
    },
    "audience": {
      "platforms": [
        "web",
        "ios",
        "android"
      ],
      "markets": [
        "MX"
      ],
      "authenticationStates": [],
      "startsAt_tz": "America/Mexico_City",
      "endsAt_tz": "America/Mexico_City",
      "timezone": "America/Mexico_City"
    },
    "id": "6a58459afdddc1612f73e804"
  },
  "promotions": [
    {
      "id": "6a584598fdddc1612f73e7ec",
      "title": "Martes de sobremesa",
      "eyebrow": "Solo por temporada",
      "description": "Postre de maíz azul de cortesía en cenas de los martes.",
      "desktopImage": {
        "id": "6a584597fdddc1612f73e7c2",
        "url": "https://d2y8b8r86vndtb.cloudfront.net/image-post2-6.webp",
        "alt": "Curving abstract shapes with an orange and blue gradient",
        "mimeType": "image/webp",
        "width": 1920,
        "height": 1080
      },
      "mobileImage": {
        "id": "6a584597fdddc1612f73e7c4",
        "url": "https://d2y8b8r86vndtb.cloudfront.net/image-post1-6.webp",
        "alt": "Curving abstract shapes with an orange and blue gradient",
        "mimeType": "image/webp",
        "width": 1920,
        "height": 1080
      },
      "placement": "home",
      "priority": 10,
      "cta": {
        "label": "Reservar",
        "destination": {
          "key": "reservations",
          "label": "Reservations",
          "path": "/reservas",
          "supportedPlatforms": [
            "web",
            "ios",
            "android"
          ]
        }
      },
      "externalPromotion": {
        "provider": "mock",
        "campaignId": "PUNCHH-DEMO-001",
        "trackingCode": "sobremesa"
      }
    }
  ]
} as const;

export const homeFixture = {
  "id": "6a5845a3fdddc1612f73e89a",
  "indexable": true,
  "layout": [
    {
      "blockType": "restaurantHero",
      "channels": [
        "ios",
        "android"
      ],
      "eyebrow": "Cocina de fuego · Ciudad de México",
      "headline": "El maíz tiene memoria.  versión mobile v1.1",
      "description": "Una cocina de barrio que transforma ingredientes mexicanos con brasas, tiempo y manos pacientes. para lograr esto",
      "image": {
        "id": "6a584598fdddc1612f73e7cc",
        "url": "https://d2y8b8r86vndtb.cloudfront.net/image-hero1-6.webp",
        "alt": "Straight metallic shapes with a blue gradient",
        "mimeType": "image/webp",
        "width": 3200,
        "height": 1800
      },
      "actions": [
        {
          "label": "Ver el menú",
          "destination": {
            "key": "menu",
            "label": "Menu",
            "path": "/menu",
            "supportedPlatforms": [
              "web",
              "ios",
              "android"
            ]
          },
          "href": "/menu"
        },
        {
          "label": "Reservar mesa",
          "destination": {
            "key": "reservations",
            "label": "Reservations",
            "path": "/reservas",
            "supportedPlatforms": [
              "web",
              "ios",
              "android"
            ]
          },
          "href": "/reservas"
        }
      ],
      "id": "6a584951605eba5ed7e31c50",
      "blockName": "hero mobile",
      "contractVersion": "1.1"
    },
    {
      "blockType": "cardGrid",
      "channels": [
        "web",
        "ios",
        "android"
      ],
      "eyebrow": "Menú de temporada",
      "title": "De la milpa a la mesa",
      "cards": [
        {
          "image": {
            "id": "6a584597fdddc1612f73e7c2",
            "url": "https://d2y8b8r86vndtb.cloudfront.net/image-post2-6.webp",
            "alt": "Curving abstract shapes with an orange and blue gradient",
            "mimeType": "image/webp",
            "width": 1920,
            "height": 1080
          },
          "title": "Tostada de kampachi",
          "description": "Chile chiltepín, aguacate tatemado y limón criollo.",
          "price": "$220",
          "id": "6a5845a37c2a72250105eea4"
        },
        {
          "image": {
            "id": "6a584598fdddc1612f73e7cc",
            "url": "https://d2y8b8r86vndtb.cloudfront.net/image-hero1-6.webp",
            "alt": "Straight metallic shapes with a blue gradient",
            "mimeType": "image/webp",
            "width": 3200,
            "height": 1800
          },
          "title": "Coliflor al rescoldo",
          "description": "Mole almendrado, hoja santa y ajonjolí tostado.",
          "price": "$185",
          "id": "6a5845a37c2a72250105eea5"
        },
        {
          "image": {
            "id": "6a584597fdddc1612f73e7c2",
            "url": "https://d2y8b8r86vndtb.cloudfront.net/image-post2-6.webp",
            "alt": "Curving abstract shapes with an orange and blue gradient",
            "mimeType": "image/webp",
            "width": 1920,
            "height": 1080
          },
          "title": "Costilla de cocción lenta",
          "description": "Adobo de chile ancho, quelites y tortillas hechas a mano.",
          "price": "$340",
          "id": "6a5845a37c2a72250105eea6"
        }
      ],
      "id": "6a5845a37c2a72250105eea7",
      "contractVersion": "1.1"
    },
    {
      "blockType": "carousel",
      "channels": [
        "ios",
        "android"
      ],
      "title": "Rituales de la casa",
      "slides": [
        {
          "image": {
            "id": "6a584598fdddc1612f73e7cc",
            "url": "https://d2y8b8r86vndtb.cloudfront.net/image-hero1-6.webp",
            "alt": "Straight metallic shapes with a blue gradient",
            "mimeType": "image/webp",
            "width": 3200,
            "height": 1800
          },
          "title": "Nixtamal diario",
          "description": "Molemos el maíz cada mañana.",
          "id": "6a5845a37c2a72250105eea8"
        },
        {
          "image": {
            "id": "6a584597fdddc1612f73e7c2",
            "url": "https://d2y8b8r86vndtb.cloudfront.net/image-post2-6.webp",
            "alt": "Curving abstract shapes with an orange and blue gradient",
            "mimeType": "image/webp",
            "width": 1920,
            "height": 1080
          },
          "title": "Fuego vivo",
          "description": "Cocinamos sobre encino y carbón.",
          "id": "6a5845a37c2a72250105eea9"
        }
      ],
      "id": "6a5845a37c2a72250105eeaa",
      "contractVersion": "1.1"
    },
    {
      "blockType": "promoRail",
      "channels": [
        "web",
        "ios",
        "android"
      ],
      "title": "Algo especial está en la mesa",
      "promotions": [
        {
          "id": "6a584598fdddc1612f73e7ec",
          "title": "Martes de sobremesa",
          "eyebrow": "Solo por temporada",
          "description": "Postre de maíz azul de cortesía en cenas de los martes.",
          "desktopImage": {
            "id": "6a584597fdddc1612f73e7c2",
            "url": "https://d2y8b8r86vndtb.cloudfront.net/image-post2-6.webp",
            "alt": "Curving abstract shapes with an orange and blue gradient",
            "mimeType": "image/webp",
            "width": 1920,
            "height": 1080
          },
          "mobileImage": {
            "id": "6a584597fdddc1612f73e7c4",
            "url": "https://d2y8b8r86vndtb.cloudfront.net/image-post1-6.webp",
            "alt": "Curving abstract shapes with an orange and blue gradient",
            "mimeType": "image/webp",
            "width": 1920,
            "height": 1080
          },
          "placement": "home",
          "priority": 10,
          "cta": {
            "label": "Reservar",
            "destination": {
              "key": "reservations",
              "label": "Reservations",
              "path": "/reservas",
              "supportedPlatforms": [
                "web",
                "ios",
                "android"
              ]
            }
          },
          "externalPromotion": {
            "provider": "mock",
            "campaignId": "PUNCHH-DEMO-001",
            "trackingCode": "sobremesa"
          }
        }
      ],
      "id": "6a5845a37c2a72250105eeab",
      "contractVersion": "1.1"
    },
    {
      "blockType": "textBlock",
      "channels": [
        "web",
        "ios",
        "android"
      ],
      "eyebrow": "Nuestra casa",
      "heading": "Comer aquí es sentarse cerca del fuego.",
      "body": "Casa Maíz celebra las recetas que viajan entre generaciones. Trabajamos con productores locales y cambiamos el menú cuando cambia la cosecha.prueba de cambio",
      "alignment": "center",
      "id": "6a5845a37c2a72250105eeac",
      "contractVersion": "1.1"
    },
    {
      "blockType": "restaurantCTA",
      "channels": [
        "web",
        "ios",
        "android"
      ],
      "headline": "Tu mesa está lista.",
      "description": "Abrimos de martes a domingo para comida y cena.",
      "label": "Reservar ahora",
      "destination": {
        "key": "reservations",
        "label": "Reservations",
        "path": "/reservas",
        "supportedPlatforms": [
          "web",
          "ios",
          "android"
        ]
      },
      "href": "/reservas",
      "tone": "tomato",
      "id": "6a5845a37c2a72250105eeae",
      "contractVersion": "1.1"
    }
  ],
  "meta": {
    "title": "Casa Maíz | Cocina mexicana de fuego",
    "image": {
      "id": "6a584598fdddc1612f73e7cc",
      "url": "https://d2y8b8r86vndtb.cloudfront.net/image-hero1-6.webp",
      "alt": "Straight metallic shapes with a blue gradient",
      "mimeType": "image/webp",
      "width": 3200,
      "height": 1800
    },
    "description": "Restaurante de cocina mexicana contemporánea en Ciudad de México."
  },
  "slug": "home",
  "title": "Casa Maíz"
} as const;

export const menuFixture = {
  "id": "6a5845a4fdddc1612f73e8a0",
  "indexable": true,
  "layout": [
    {
      "blockType": "textBlock",
      "channels": [
        "web",
        "ios",
        "android"
      ],
      "eyebrow": "Seasonal menu",
      "heading": "From the milpa to the table",
      "body": "The menu changes with the harvest. These are a few dishes currently coming off the comal and the fire.",
      "alignment": "center",
      "id": "6a5845a47c2a72250105eeaf",
      "contractVersion": "1.1"
    },
    {
      "blockType": "cardGrid",
      "channels": [
        "web",
        "ios",
        "android"
      ],
      "eyebrow": "To share",
      "title": "At the table",
      "cards": [
        {
          "image": {
            "id": "6a584597fdddc1612f73e7c2",
            "url": "https://d2y8b8r86vndtb.cloudfront.net/image-post2-6.webp",
            "alt": "Curving abstract shapes with an orange and blue gradient",
            "mimeType": "image/webp",
            "width": 1920,
            "height": 1080
          },
          "title": "Blue corn tetela",
          "description": "Beans, hoja santa, fresh cheese and salsa macha.",
          "price": "$145",
          "id": "6a5845a47c2a72250105eeb0"
        },
        {
          "image": {
            "id": "6a584597fdddc1612f73e7c2",
            "url": "https://d2y8b8r86vndtb.cloudfront.net/image-post2-6.webp",
            "alt": "Curving abstract shapes with an orange and blue gradient",
            "mimeType": "image/webp",
            "width": 1920,
            "height": 1080
          },
          "title": "Mushroom taco",
          "description": "Wild mushrooms, chile pasilla and avocado leaf.",
          "price": "$95",
          "id": "6a5845a47c2a72250105eeb1"
        },
        {
          "image": {
            "id": "6a584597fdddc1612f73e7c2",
            "url": "https://d2y8b8r86vndtb.cloudfront.net/image-post2-6.webp",
            "alt": "Curving abstract shapes with an orange and blue gradient",
            "mimeType": "image/webp",
            "width": 1920,
            "height": 1080
          },
          "title": "Catch of the day",
          "description": "Green pipian, grilled vegetables and herbs.",
          "price": "$310",
          "id": "6a5845a47c2a72250105eeb2"
        }
      ],
      "id": "6a5845a47c2a72250105eeb3",
      "contractVersion": "1.1"
    },
    {
      "blockType": "restaurantCTA",
      "channels": [
        "web",
        "ios",
        "android"
      ],
      "headline": "Come hungry.",
      "description": "Our team will guide you through the complete seasonal menu.",
      "label": "Reserve a table",
      "destination": {
        "key": "reservations",
        "label": "Reservations",
        "path": "/reservas",
        "supportedPlatforms": [
          "web",
          "ios",
          "android"
        ]
      },
      "href": "/reservas",
      "tone": "ink",
      "id": "6a5845a47c2a72250105eeb4",
      "contractVersion": "1.1"
    },
    {
      "blockType": "promoRail",
      "channels": [
        "ios",
        "android"
      ],
      "title": "Example de promo",
      "promotions": [
        {
          "id": "6a5847fa4750f6b0ccc475be",
          "title": "Promoción exclusiva para mobile",
          "eyebrow": "test",
          "description": "Esta es una promo que es exclusiva para el mobile",
          "desktopImage": {
            "id": "6a584597fdddc1612f73e7c0",
            "url": "https://d2y8b8r86vndtb.cloudfront.net/image-post3-6.webp",
            "alt": "Curving abstract shapes with an orange and blue gradient",
            "mimeType": "image/webp",
            "width": 1920,
            "height": 1080
          },
          "mobileImage": {
            "id": "6a584598fdddc1612f73e7cc",
            "url": "https://d2y8b8r86vndtb.cloudfront.net/image-hero1-6.webp",
            "alt": "Straight metallic shapes with a blue gradient",
            "mimeType": "image/webp",
            "width": 3200,
            "height": 1800
          },
          "placement": "menu",
          "priority": 10,
          "cta": {
            "label": "Come y entra a esto",
            "destination": {
              "key": "reservations",
              "label": "Reservations",
              "path": "/reservas",
              "supportedPlatforms": [
                "web",
                "ios",
                "android"
              ]
            }
          },
          "externalPromotion": {
            "provider": "mock",
            "campaignId": "example"
          }
        }
      ],
      "id": "6a58490d605eba5ed7e31c4c",
      "contractVersion": "1.1"
    },
    {
      "blockType": "imageBlock",
      "channels": [
        "web",
        "ios",
        "android"
      ],
      "image": {
        "id": "6a584597fdddc1612f73e7c2",
        "url": "https://d2y8b8r86vndtb.cloudfront.net/image-post2-6.webp",
        "alt": "Curving abstract shapes with an orange and blue gradient",
        "mimeType": "image/webp",
        "width": 1920,
        "height": 1080
      },
      "mobileImage": {
        "id": "6a584597fdddc1612f73e7c0",
        "url": "https://d2y8b8r86vndtb.cloudfront.net/image-post3-6.webp",
        "alt": "Curving abstract shapes with an orange and blue gradient",
        "mimeType": "image/webp",
        "width": 1920,
        "height": 1080
      },
      "fullBleed": false,
      "id": "6a595f6a4844588230cd97ab",
      "contractVersion": "1.1"
    }
  ],
  "meta": {
    "title": "Menu | Casa Maiz",
    "description": "Seasonal menu from Casa Maiz."
  },
  "slug": "menu",
  "title": "Menu"
} as const;

export const legalFixture = {
  "title": "Aviso de privacidad",
  "key": "privacy_policy",
  "type": "privacy",
  "summary": "Cómo usamos y protegemos tus datos.",
  "content": {
    "root": {
      "children": [
        {
          "children": [
            {
              "text": "Casa Maíz utiliza tus datos únicamente para gestionar reservaciones y comunicaciones autorizadas. prueba desde la legalidad",
              "type": "text",
              "version": 1
            }
          ],
          "direction": "ltr",
          "format": "",
          "indent": 0,
          "type": "paragraph",
          "version": 1
        }
      ],
      "direction": "ltr",
      "format": "",
      "indent": 0,
      "type": "root",
      "version": 1
    }
  },
  "jurisdiction": "MX",
  "legalVersion": "1.0",
  "effectiveAt": "2026-07-16T02:44:43.107Z",
  "audience": {
    "platforms": [
      "web",
      "ios",
      "android"
    ],
    "authenticationStates": [],
    "startsAt_tz": "America/Mexico_City",
    "endsAt_tz": "America/Mexico_City",
    "timezone": "America/Mexico_City"
  },
  "id": "6a58459bfdddc1612f73e831"
} as const;
