export type ArtworkCategory = "picture_book" | "characters" | "editorial";

export interface IllustrationItem {
  id: string;
  src: string;
  titleEs: string;
  titleEn: string;
  category: ArtworkCategory;
  techniqueEs: string;
  techniqueEn: string;
  descriptionEs: string;
  descriptionEn: string;
  aspect?: "landscape" | "portrait" | "square";
  isSample?: boolean;
}

/**
 * Curated metadata for Pablo Miguel's illustrations in public/illustrations/.
 */
export const CURATED_ARTWORKS: Record<string, Omit<IllustrationItem, "id" | "src" | "isSample">> = {
  "10.jpg": {
    titleEs: "Lena entre conejitos y flores",
    titleEn: "Lena Among Bunnies & Blooms",
    category: "characters",
    techniqueEs: "Acuarela digital y textura de papel",
    techniqueEn: "Digital watercolor & cold-press texture",
    descriptionEs:
      "Escena protagonizada por Lena y su perro Fin rodeados de conejos blancos y flores silvestres.",
    descriptionEn:
      "Character-focused scene featuring Lena and her dog Fin surrounded by white bunnies and wildflowers.",
    aspect: "square",
  },
  "2.jpg": {
    titleEs: "Buenos días en la granja",
    titleEn: "Good Morning at the Farm",
    category: "picture_book",
    techniqueEs: "Acuarela digital",
    techniqueEn: "Digital watercolor",
    descriptionEs:
      "Lena saluda al caballo junto al estanque de los patos, con el granero y la pradera al fondo.",
    descriptionEn:
      "Lena greets the horse beside the duck pond, with the red barn and meadow in the distance.",
    aspect: "square",
  },
  "4.jpg": {
    titleEs: "Tarde de juegos en el granero",
    titleEn: "Playtime by the Barn Door",
    category: "characters",
    techniqueEs: "Acuarela digital",
    techniqueEn: "Digital watercolor",
    descriptionEs:
      "Momento tierno junto a la puerta del granero con gatitos curiosos y Fin.",
    descriptionEn:
      "Warm character moment by the red barn door with playful kittens and Fin.",
    aspect: "square",
  },
  "14.jpg": {
    titleEs: "El paseo de la mañana (POV)",
    titleEn: "Morning Farm Walk (POV)",
    category: "picture_book",
    techniqueEs: "Acuarela digital",
    techniqueEn: "Digital watercolor",
    descriptionEs:
      "Composición en primera persona desde la mirada de Lena caminando por la granja con Fin.",
    descriptionEn:
      "First-person perspective looking down at Lena's path through the lively morning farm.",
    aspect: "square",
  },
  "illus. of page 16-17.jpg": {
    titleEs: "Cachorros jugando en la pradera",
    titleEn: "Puppies Chasing Light in the Meadow",
    category: "picture_book",
    techniqueEs: "Acuarela digital en doble página",
    techniqueEn: "Digital watercolor double-page spread",
    descriptionEs:
      "Doble página de álbum infantil con pinceladas suaves de hierba y tres cachorros llenos de energía.",
    descriptionEn:
      "Double-page picture book spread with soft grassy washes and three energetic puppies.",
    aspect: "landscape",
  },
  "7.jpg": {
    titleEs: "Celebración nocturna bajo las luces",
    titleEn: "Night Celebration Under the Lights",
    category: "editorial",
    techniqueEs: "Acuarela digital panorámica",
    techniqueEn: "Panoramic digital watercolor",
    descriptionEs:
      "Escena coral nocturna con delfines rosados, panda, quetzal, pingüino y monos en fiesta.",
    descriptionEn:
      "Festive nighttime ensemble featuring pink dolphins, panda, quetzal, penguin, and monkeys.",
    aspect: "landscape",
  },
  "12.jpg": {
    titleEs: "Reunión junto al lago del parque",
    titleEn: "Gathering by the Park Lagoon",
    category: "picture_book",
    techniqueEs: "Acuarela digital en doble página",
    techniqueEn: "Digital watercolor double-page spread",
    descriptionEs:
      "Doble página luminosa con fauna diversa compartiendo el claro entre flores y agua.",
    descriptionEn:
      "Bright double-page spread with diverse animals sharing a sunny lakeside clearing.",
    aspect: "landscape",
  },
  "8.jpg": {
    titleEs: "El águila sobre el sendero",
    titleEn: "The Eagle Overlooking the Path",
    category: "editorial",
    techniqueEs: "Acuarela digital",
    techniqueEn: "Digital watercolor",
    descriptionEs:
      "Perspectiva cenital en diagonal que guía la mirada por el parque desde la rama del águila.",
    descriptionEn:
      "Diagonal overhead composition guiding the eye across the park from the eagle's perch.",
    aspect: "landscape",
  },
};

export const SAMPLE_ARTWORKS: IllustrationItem[] = [
  {
    id: "sample-lena-meadow",
    src: "/illustrations/samples/sample-meadow.svg",
    titleEs: "Lena y Fin en la pradera",
    titleEn: "Lena & Fin in the Meadow",
    category: "picture_book",
    techniqueEs: "Acuarela digital",
    techniqueEn: "Digital watercolor",
    descriptionEs: "Lámina de muestra — coloca tus propias ilustraciones en public/illustrations/ para reemplazar las muestras.",
    descriptionEn: "Sample placeholder — drop your own illustrations into public/illustrations/ to replace samples.",
    aspect: "landscape",
    isSample: true,
  },
  {
    id: "sample-woodland-friends",
    src: "/illustrations/samples/sample-woodland.svg",
    titleEs: "Encuentro en el bosque",
    titleEn: "Woodland Encounter",
    category: "picture_book",
    techniqueEs: "Acuarela digital y lápiz suave",
    techniqueEn: "Digital watercolor & soft pencil",
    descriptionEs: "Lámina de muestra para escena narrativa de fábula infantil.",
    descriptionEn: "Sample placeholder for a woodland fable narrative scene.",
    aspect: "square",
    isSample: true,
  },
  {
    id: "sample-character-sheet",
    src: "/illustrations/samples/sample-character.svg",
    titleEs: "Estudio de personaje infantil",
    titleEn: "Children's Character Study",
    category: "characters",
    techniqueEs: "Acuarela digital",
    techniqueEn: "Digital watercolor",
    descriptionEs: "Lámina de muestra para exploración de expresiones y paleta.",
    descriptionEn: "Sample placeholder for character expressions and color palette exploration.",
    aspect: "portrait",
    isSample: true,
  },
  {
    id: "sample-night-lanterns",
    src: "/illustrations/samples/sample-night.svg",
    titleEs: "Celebración nocturna en la costa",
    titleEn: "Coastal Night Celebration",
    category: "editorial",
    techniqueEs: "Acuarela digital",
    techniqueEn: "Digital watercolor",
    descriptionEs: "Lámina de muestra con contraste cálido-frío para cierre de capítulo.",
    descriptionEn: "Sample placeholder with warm-cool lighting for chapter endings.",
    aspect: "landscape",
    isSample: true,
  },
];
