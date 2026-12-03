import { MediaItem, ScanResult } from '../types';

export const DEMO_PROJECT_ROOT = '/Volumes/QNAP_PRODUCTION/PROJETS_2026/SERIE_DOCU_EP04';
export const DEMO_PROJECT_NAME = 'SERIE_DOCU_EP04_v12.prproj';

export function getDemoScanResult(): ScanResult {
  const root = DEMO_PROJECT_ROOT;

  const mediaItems: MediaItem[] = [
    // --- 🟢 CONFORMES (Inside MEDIAS, PACKAGING, EXPORTS, PROJETS) ---
    {
      id: 'm-1',
      name: 'EP04_Interview_Real_CamA_4K.mov',
      originalPath: `${root}/MEDIAS/RUSHES/INTERVIEWS/EP04_Interview_Real_CamA_4K.mov`,
      relativePath: 'MEDIAS/RUSHES/INTERVIEWS/EP04_Interview_Real_CamA_4K.mov',
      folderCategory: 'MEDIAS',
      isConsolidated: true,
      status: 'SAFE',
      sizeBytes: 2840000000, // 2.84 GB
      fileType: 'video',
      duration: '14:20',
      resolution: '3840x2160 (4K)',
      codec: 'ProRes 422 HQ',
      copiedToCollect: false,
    },
    {
      id: 'm-2',
      name: 'EP04_Interview_Real_CamB_2K.mov',
      originalPath: `${root}/MEDIAS/RUSHES/INTERVIEWS/EP04_Interview_Real_CamB_2K.mov`,
      relativePath: 'MEDIAS/RUSHES/INTERVIEWS/EP04_Interview_Real_CamB_2K.mov',
      folderCategory: 'MEDIAS',
      isConsolidated: true,
      status: 'SAFE',
      sizeBytes: 1420000000, // 1.42 GB
      fileType: 'video',
      duration: '14:20',
      resolution: '1920x1080',
      codec: 'ProRes 422',
      copiedToCollect: false,
    },
    {
      id: 'm-3',
      name: 'EP04_Drone_B-Roll_Montagne.mp4',
      originalPath: `${root}/MEDIAS/RUSHES/DRONE/EP04_Drone_B-Roll_Montagne.mp4`,
      relativePath: 'MEDIAS/RUSHES/DRONE/EP04_Drone_B-Roll_Montagne.mp4',
      folderCategory: 'MEDIAS',
      isConsolidated: true,
      status: 'SAFE',
      sizeBytes: 890000000, // 890 MB
      fileType: 'video',
      duration: '03:45',
      resolution: '3840x2160 (4K)',
      codec: 'H.264 High',
      copiedToCollect: false,
    },
    {
      id: 'm-4',
      name: 'EP04_VoiceOver_Fr_Final.wav',
      originalPath: `${root}/MEDIAS/AUDIO/VO/EP04_VoiceOver_Fr_Final.wav`,
      relativePath: 'MEDIAS/AUDIO/VO/EP04_VoiceOver_Fr_Final.wav',
      folderCategory: 'MEDIAS',
      isConsolidated: true,
      status: 'SAFE',
      sizeBytes: 145000000, // 145 MB
      fileType: 'audio',
      duration: '22:10',
      codec: '24-bit 48kHz WAV',
      copiedToCollect: false,
    },
    {
      id: 'm-5',
      name: 'PACK_LowerThird_Animate.mogrt',
      originalPath: `${root}/PACKAGING/GRAPHISME/PACK_LowerThird_Animate.mogrt`,
      relativePath: 'PACKAGING/GRAPHISME/PACK_LowerThird_Animate.mogrt',
      folderCategory: 'PACKAGING',
      isConsolidated: true,
      status: 'SAFE',
      sizeBytes: 32000000, // 32 MB
      fileType: 'graphics',
      copiedToCollect: false,
    },
    {
      id: 'm-6',
      name: 'Logo_Chaine_Transparent_4K.png',
      originalPath: `${root}/PACKAGING/LOGOS/Logo_Chaine_Transparent_4K.png`,
      relativePath: 'PACKAGING/LOGOS/Logo_Chaine_Transparent_4K.png',
      folderCategory: 'PACKAGING',
      isConsolidated: true,
      status: 'SAFE',
      sizeBytes: 12500000, // 12.5 MB
      fileType: 'image',
      resolution: '3840x2160',
      copiedToCollect: false,
    },
    {
      id: 'm-7',
      name: 'EXPORTS_Validation_Client_v03.mp4',
      originalPath: `${root}/EXPORTS/VALIDATION/EXPORTS_Validation_Client_v03.mp4`,
      relativePath: 'EXPORTS/VALIDATION/EXPORTS_Validation_Client_v03.mp4',
      folderCategory: 'EXPORTS',
      isConsolidated: true,
      status: 'SAFE',
      sizeBytes: 620000000, // 620 MB
      fileType: 'video',
      duration: '24:15',
      resolution: '1920x1080',
      copiedToCollect: false,
    },

    // --- ⚠️ NON CONSOLIDÉS (DANS DOSSIER DESARCHIVAGE & EXTERNES) ---
    {
      id: 'm-8',
      name: 'ARCHIVE_2023_Interview_Temoin_A.mov',
      originalPath: `${root}/DESARCHIVAGE/PROJET_SAISON01_2023/MEDIAS/RUSHES/ARCHIVE_2023_Interview_Temoin_A.mov`,
      relativePath: 'DESARCHIVAGE/PROJET_SAISON01_2023/MEDIAS/RUSHES/ARCHIVE_2023_Interview_Temoin_A.mov',
      folderCategory: 'DESARCHIVAGE',
      isConsolidated: false,
      status: 'UNCONSOLIDATED',
      sizeBytes: 3450000000, // 3.45 GB
      fileType: 'video',
      duration: '18:50',
      resolution: '3840x2160',
      codec: 'ProRes 422 HQ',
      copiedToCollect: false,
      notes: 'Importé depuis l ancien projet S01 dans DESARCHIVAGE',
    },
    {
      id: 'm-9',
      name: 'ARCHIVE_2023_PlanLarge_Usine.mov',
      originalPath: `${root}/DESARCHIVAGE/PROJET_SAISON01_2023/MEDIAS/RUSHES/ARCHIVE_2023_PlanLarge_Usine.mov`,
      relativePath: 'DESARCHIVAGE/PROJET_SAISON01_2023/MEDIAS/RUSHES/ARCHIVE_2023_PlanLarge_Usine.mov',
      folderCategory: 'DESARCHIVAGE',
      isConsolidated: false,
      status: 'UNCONSOLIDATED',
      sizeBytes: 1980000000, // 1.98 GB
      fileType: 'video',
      duration: '08:12',
      resolution: '3840x2160',
      codec: 'ProRes 422 HQ',
      copiedToCollect: false,
      notes: 'Importé depuis DESARCHIVAGE',
    },
    {
      id: 'm-10',
      name: 'ARCHIVE_2024_Musique_Theme_Tension.wav',
      originalPath: `${root}/DESARCHIVAGE/AUDIO_BANQUE_2024/ARCHIVE_2024_Musique_Theme_Tension.wav`,
      relativePath: 'DESARCHIVAGE/AUDIO_BANQUE_2024/ARCHIVE_2024_Musique_Theme_Tension.wav',
      folderCategory: 'DESARCHIVAGE',
      isConsolidated: false,
      status: 'UNCONSOLIDATED',
      sizeBytes: 88000000, // 88 MB
      fileType: 'audio',
      duration: '03:40',
      codec: '24-bit 48kHz WAV',
      copiedToCollect: false,
    },
    {
      id: 'm-11',
      name: 'ARCHIVE_Illustration_Carte_Ancienne.psd',
      originalPath: `${root}/DESARCHIVAGE/GRAPHIQUES_S01/ARCHIVE_Illustration_Carte_Ancienne.psd`,
      relativePath: 'DESARCHIVAGE/GRAPHIQUES_S01/ARCHIVE_Illustration_Carte_Ancienne.psd',
      folderCategory: 'DESARCHIVAGE',
      isConsolidated: false,
      status: 'UNCONSOLIDATED',
      sizeBytes: 142000000, // 142 MB
      fileType: 'graphics',
      copiedToCollect: false,
    },
    {
      id: 'm-12',
      name: 'Bruitage_Impact_Cinematographique.wav',
      originalPath: `${root}/DESARCHIVAGE/AUDIO_BANQUE_2024/SFX/Bruitage_Impact_Cinematographique.wav`,
      relativePath: 'DESARCHIVAGE/AUDIO_BANQUE_2024/SFX/Bruitage_Impact_Cinematographique.wav',
      folderCategory: 'DESARCHIVAGE',
      isConsolidated: false,
      status: 'UNCONSOLIDATED',
      sizeBytes: 12000000, // 12 MB
      fileType: 'audio',
      duration: '00:08',
      copiedToCollect: false,
    },
    {
      id: 'm-13',
      name: 'Photo_Archives_Presse_1998.jpg',
      originalPath: '/Users/monteur/Downloads/Photo_Archives_Presse_1998.jpg',
      relativePath: 'Téléchargements/Photo_Archives_Presse_1998.jpg',
      folderCategory: 'EXTERNAL',
      isConsolidated: false,
      status: 'UNCONSOLIDATED',
      sizeBytes: 8500000, // 8.5 MB
      fileType: 'image',
      resolution: '4000x3000',
      copiedToCollect: false,
      notes: 'Fichier situé dans le dossier Téléchargements (Hors projet QNAP)',
    },
    {
      id: 'm-14',
      name: 'Musique_Inspiration_Maquette_v2.mp3',
      originalPath: '/Users/monteur/Desktop/Musique_Inspiration_Maquette_v2.mp3',
      relativePath: 'Bureau/Musique_Inspiration_Maquette_v2.mp3',
      folderCategory: 'EXTERNAL',
      isConsolidated: false,
      status: 'UNCONSOLIDATED',
      sizeBytes: 14000000, // 14 MB
      fileType: 'audio',
      duration: '02:30',
      copiedToCollect: false,
      notes: 'Fichier situé sur le Bureau Mac',
    }
  ];

  const totalMediaCount = mediaItems.length;
  const consolidatedCount = mediaItems.filter(m => m.isConsolidated).length;
  const unconsolidatedCount = mediaItems.filter(m => !m.isConsolidated).length;
  const desarchivageCount = mediaItems.filter(m => m.folderCategory === 'DESARCHIVAGE').length;
  const externalCount = mediaItems.filter(m => m.folderCategory === 'EXTERNAL').length;

  const totalBytes = mediaItems.reduce((acc, m) => acc + m.sizeBytes, 0);
  const unconsolidatedBytes = mediaItems.filter(m => !m.isConsolidated).reduce((acc, m) => acc + m.sizeBytes, 0);

  // Simulation: DESARCHIVAGE folder has 48.5 GB total because it contains a whole old project,
  // but only 5.68 GB of media are actually used in our current Premiere project!
  const desarchivageTotalFolderBytes = 52100000000; // ~52.1 GB sitting in DESARCHIVAGE

  return {
    summary: {
      projectName: 'SERIE_DOCU_EP04',
      projectRoot: root,
      prprojFileName: DEMO_PROJECT_NAME,
      totalMediaCount,
      consolidatedCount,
      unconsolidatedCount,
      desarchivageCount,
      externalCount,
      missingCount: 0,
      totalBytes,
      unconsolidatedBytes,
      desarchivageTotalFolderBytes,
      isReadyForArchiving: unconsolidatedCount === 0,
      isCollected: false,
      folderStatus: {
        exportsFound: true,
        mediasFound: true,
        packagingFound: true,
        projetsFound: true,
        desarchivageFound: true,
        collecteFolderFound: false,
        customFolders: [],
      }
    },
    mediaItems,
  };
}
