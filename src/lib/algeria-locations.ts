import wilayasData from "geoalgeria/data/wilayas.json";
import communesW1W23 from "geoalgeria/data/communes_w1_w23.json";
import communesW24W48 from "geoalgeria/data/communes_w24_w48.json";
import communesW49W69 from "geoalgeria/data/communes_w49_w69.json";

export type AlgeriaWilaya = {
  code: number;
  nameFr: string;
  nameAr: string;
};

export type AlgeriaCommune = {
  wilayaCode: number;
  nameFr: string;
  nameAr: string;
};

type WilayaRow = {
  code: number;
  name_fr: string;
  name_ar: string;
};

type WilayasFile = {
  wilayas: WilayaRow[];
};

type CommuneRow = {
  wilaya_code: number;
  name_fr: string;
  name_ar: string;
};

const allCommunes = [
  ...(communesW1W23 as CommuneRow[]),
  ...(communesW24W48 as CommuneRow[]),
  ...(communesW49W69 as CommuneRow[]),
];

const wilayas = (wilayasData as WilayasFile).wilayas ?? [];

export const algeriaWilayas: AlgeriaWilaya[] = wilayas
  .map((wilaya) => ({
    code: wilaya.code,
    nameFr: wilaya.name_fr,
    nameAr: wilaya.name_ar,
  }))
  .sort((a, b) => a.code - b.code);

export const algeriaCommunes: AlgeriaCommune[] = allCommunes.map((commune) => ({
  wilayaCode: commune.wilaya_code,
  nameFr: commune.name_fr,
  nameAr: commune.name_ar,
}));
