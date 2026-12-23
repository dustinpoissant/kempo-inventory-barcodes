/*
  The paper sizes a sheet can be printed on, and which way up. Sizes are inches, short side first (portrait).
  Nothing here touches the database.
*/

export const PAPER_SIZES = [
  { key: 'letter', name: 'US Letter', width: 8.5, height: 11 },
  { key: 'legal', name: 'US Legal', width: 8.5, height: 14 },
  { key: 'tabloid', name: 'Tabloid', width: 11, height: 17 },
  { key: 'a3', name: 'A3', width: 11.69, height: 16.54 },
  { key: 'a4', name: 'A4', width: 8.27, height: 11.69 },
  { key: 'a5', name: 'A5', width: 5.83, height: 8.27 },
  { key: 'a6', name: 'A6', width: 4.13, height: 5.83 },
  { key: '4x6', name: '4 × 6 in (shipping label)', width: 4, height: 6 },
];

/* The paper of the site's settings, which is the one used unless a print asks for another. */
export const DEFAULT_PAPER = 'default';

export const ORIENTATIONS = ['portrait', 'landscape'];

/*
  The config with the paper a print asked for. Anything not recognised is ignored, so a mistyped or old address
  prints on the site's paper instead of failing.

    choice: { paper: 'a4' | 'default', orientation: 'portrait' | 'landscape' }
    resolves to the config with sheetWidth and sheetHeight set, plus `paper` and `orientation` as used.

  With no orientation asked for, a preset paper is portrait and the site's own paper stays as its settings have it.
*/
export const resolvePaper = (config, { paper, orientation } = {}) => {
  const preset = PAPER_SIZES.find(size => size.key === paper);
  let width = preset ? preset.width : config.sheetWidth;
  let height = preset ? preset.height : config.sheetHeight;
  const wanted = ORIENTATIONS.includes(orientation) ? orientation : preset ? 'portrait' : width > height ? 'landscape' : 'portrait';
  const [short, long] = [Math.min(width, height), Math.max(width, height)];
  [width, height] = wanted === 'landscape' ? [long, short] : [short, long];
  return { ...config, sheetWidth: width, sheetHeight: height, paper: preset ? preset.key : DEFAULT_PAPER, orientation: wanted };
};
