export type Bank = { name: string; logo?: string };

/** Bank list for the payment settings picker. `logo` is a slug under
 *  public/banks (source + license: public/banks/README.md). */
export const BANK_GROUPS: { label: string; banks: Bank[] }[] = [
  {
    label: "Bank BUMN",
    banks: [
      { name: "Bank Mandiri", logo: "mandiri" },
      { name: "Bank Rakyat Indonesia (BRI)", logo: "bri" },
      { name: "Bank Negara Indonesia (BNI)", logo: "bni" },
      { name: "Bank Tabungan Negara (BTN)", logo: "btn" },
      { name: "Bank Syariah Indonesia (BSI)", logo: "bsi" },
    ],
  },
  {
    label: "Bank swasta nasional",
    banks: [
      { name: "Bank Central Asia (BCA)", logo: "bca" },
      { name: "Bank CIMB Niaga", logo: "cimb-niaga" },
      { name: "Bank Permata", logo: "permata" },
      { name: "Bank Danamon", logo: "danamon" },
      { name: "Bank Pan Indonesia (Panin)", logo: "paninbank" },
      { name: "Bank OCBC Indonesia", logo: "ocbc-nisp" },
      { name: "Bank Maybank Indonesia", logo: "maybank" },
      { name: "Bank Mega", logo: "mega" },
      { name: "Bank UOB Indonesia", logo: "uob" },
      { name: "Bank BTPN", logo: "btpn" },
      { name: "Bank KB Bukopin", logo: "kb-bukopin" },
      { name: "Bank Sinarmas", logo: "sinarmas" },
      { name: "Bank Capital Indonesia", logo: "bank-capital" },
      { name: "Bank QNB Indonesia", logo: "qnb" },
      { name: "Bank Woori Saudara", logo: "bank-woori-saudara" },
      { name: "Bank Shinhan Indonesia", logo: "shinhan-bank" },
      { name: "Bank IBK Indonesia", logo: "ibk-bank" },
      { name: "Bank Mestika Dharma", logo: "bank-mestika-dharma" },
      { name: "Bank Sahabat Sampoerna", logo: "bank-sahabat-sampoerna" },
      { name: "Bank Nationalnobu", logo: "nobu" },
      { name: "Bank Bisnis Internasional" },
      { name: "Bank Ina Perdana", logo: "bank-ina" },
      { name: "Bank Victoria Internasional", logo: "bank-victoria" },
      { name: "Bank Ganesha", logo: "bank-ganesha" },
      { name: "Bank MNC Internasional", logo: "mnc-bank" },
      { name: "Bank Yudha Bhakti" },
      { name: "Bank Harda Internasional" },
      { name: "Bank Fama Internasional" },
      { name: "Bank Dinar Indonesia" },
      { name: "Bank Oke Indonesia" },
      { name: "Bank Resona Perdania", logo: "bank-resona-perdania" },
      { name: "Bank Amar Indonesia", logo: "amar-bank" },
      { name: "Bank Bumi Arta", logo: "bank-bumi-artha" },
      { name: "Bank Index Selindo", logo: "bank-index-selindo" },
      { name: "Bank Mayora", logo: "bank-mayora" },
      { name: "Bank SBI Indonesia", logo: "sbi-indonesia" },
      { name: "Bank China Construction Bank Indonesia", logo: "ccb-indonesia" },
      { name: "Bank CTBC Indonesia", logo: "ctbc-bank" },
      { name: "Bank JTrust Indonesia" },
      { name: "Bank Kesejahteraan Ekonomi" },
      { name: "Bank Multiarta Sentosa" },
      { name: "Bank DBS Indonesia", logo: "dbs" },
      { name: "Bank HSBC Indonesia", logo: "hsbc" },
      { name: "Bank Standard Chartered Indonesia", logo: "standard-chartered" },
      { name: "Bank Citibank Indonesia", logo: "citibank" },
      { name: "Bank of China", logo: "bank-of-china" },
      { name: "Bank ICBC Indonesia", logo: "icbc" },
      { name: "Bank BNP Paribas Indonesia", logo: "bnp-paribas" },
      { name: "Bank Mizuho Indonesia", logo: "mizuho-bank" },
    ],
  },
  {
    label: "Bank syariah",
    banks: [
      { name: "Bank Muamalat", logo: "muamalat" },
      { name: "BCA Syariah", logo: "bca-syariah" },
      { name: "BTPN Syariah", logo: "btpn-syariah" },
      { name: "Bank Mega Syariah", logo: "mega-syariah" },
      { name: "Bank Panin Dubai Syariah", logo: "panin-dubai-syariah" },
      { name: "Bank Victoria Syariah", logo: "bank-victoria-syariah" },
      { name: "Bank KB Bukopin Syariah", logo: "kb-bukopin-syariah" },
      { name: "Bank Aladin Syariah", logo: "aladin" },
    ],
  },
  {
    label: "Bank digital",
    banks: [
      { name: "Bank Jago", logo: "jago" },
      { name: "Allo Bank", logo: "allo" },
      { name: "Bank Neo Commerce", logo: "neobank" },
      { name: "Bank Raya", logo: "bank-raya" },
      { name: "SeaBank Indonesia", logo: "seabank" },
      { name: "blu by BCA Digital", logo: "blu-bca" },
      { name: "Bank Hijra" },
      { name: "Superbank Indonesia", logo: "superbank" },
      { name: "Bank Saqu", logo: "bank-saqu" },
    ],
  },
  {
    label: "Bank pembangunan daerah (BPD)",
    banks: [
      { name: "Bank BJB", logo: "bank-bjb" },
      { name: "Bank DKI", logo: "bank-jakarta" },
      { name: "Bank Jateng", logo: "bank-bpd-jateng" },
      { name: "Bank Jatim", logo: "bank-bpd-jatim" },
      { name: "Bank DIY", logo: "bank-bpd-diy" },
      { name: "Bank Sumut", logo: "bank-bpd-sumut" },
      { name: "Bank Nagari (Sumbar)", logo: "bank-nagari" },
      { name: "Bank Riau Kepri Syariah", logo: "bank-bpd-riau-kepri-syariah" },
      { name: "Bank Sumsel Babel", logo: "bank-bpd-sumsel-babel" },
      { name: "Bank Lampung", logo: "bank-bpd-lampung" },
      { name: "Bank Kalbar", logo: "bank-bpd-kalbar" },
      { name: "Bank Kaltimtara", logo: "bank-bpd-kalimantan-timur" },
      { name: "Bank Kalsel", logo: "bank-bpd-kalsel" },
      { name: "Bank Kalteng", logo: "bank-bpd-kalteng" },
      { name: "Bank Sulselbar", logo: "bank-bpd-sulselbar" },
      { name: "Bank Sulutgo", logo: "bank-bpd-sulutgo" },
      { name: "Bank Sulteng", logo: "bank-bpd-sulteng" },
      { name: "Bank Sultra", logo: "bank-bpd-sultra" },
      { name: "Bank Maluku Malut", logo: "bank-bpd-maluku-malut" },
      { name: "Bank Papua", logo: "bank-bpd-papua" },
      { name: "BPD Bali", logo: "bank-bpd-bali" },
      { name: "Bank NTB Syariah", logo: "bank-bpd-ntb-syariah" },
      { name: "Bank NTT", logo: "bank-bpd-ntt" },
      { name: "Bank Aceh Syariah", logo: "bank-bpd-aceh" },
      { name: "Bank Bengkulu", logo: "bank-bengkulu" },
      { name: "Bank Banten", logo: "bank-bpd-banten" },
    ],
  },
];

const ALL_BANKS = BANK_GROUPS.flatMap((group) => group.banks).reduce<Map<string, Bank>>(
  (map, bank) => map.set(bank.name, bank),
  new Map(),
);

export const isKnownBank = (name: string) => ALL_BANKS.has(name);

export const findBank = (name: string) => ALL_BANKS.get(name);

export const bankInitials = (name: string) =>
  name
    .replace(/\([^)]*\)/g, " ")
    .split(/\s+/)
    .filter((word) => word && !/^(bank|pt)$/i.test(word))
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() ?? "")
    .join("") || "?";
