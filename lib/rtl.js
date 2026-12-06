// Which rows of a terminal screen should be laid out right to left.
// Pure: takes the text of each row, returns one true/false per row.
//
// A terminal wraps a paragraph into rows, and a row of an Arabic paragraph can
// begin with an English word ("GründerCafé ...", "template ..."). Judging each
// row by its first letter then flips some rows and not others, and the
// paragraph falls apart. So the decision is made per paragraph: rows that
// follow each other without a gap are one block, and the whole block gets one
// direction.
//
// A block reads right to left when either is true:
//   - it opens in a right-to-left script (its first letter or digit is Arabic
//     or Hebrew), or
//   - at least 30% of its letters are right-to-left.
// The second rule is for Arabic that leans heavily on English terms: such a
// paragraph can hold more Latin letters than Arabic ones and still be an
// Arabic sentence. An English paragraph that quotes an Arabic word or two
// stays well under 30% and is left alone.

// Hebrew, Arabic (letters and Arabic-Indic digits) and their presentation forms.
const RTL = '\\u0590-\\u08FF\\uFB1D-\\uFDFF\\uFE70-\\uFEFC';
const LATIN = 'A-Za-z\\u00C0-\\u024F';
const RTL_LETTERS = new RegExp(`[${RTL}]`, 'g');
const LATIN_LETTERS = new RegExp(`[${LATIN}]`, 'g');
const RTL_ONE = new RegExp(`[${RTL}]`);
const FIRST_LETTER = new RegExp(`[${LATIN}${RTL}]`);
const RTL_SHARE = 0.3;

const count = (text, re) => (text.match(re) || []).length;

function rtlRows(rowTexts) {
  const out = new Array(rowTexts.length).fill(false);
  let block = [];
  let rtl = 0;
  let latin = 0;
  let opensRtl = null; // direction of the block's first letter, once seen

  const close = () => {
    if (rtl > 0 && (opensRtl || rtl >= RTL_SHARE * (rtl + latin))) {
      for (const y of block) out[y] = true;
    }
    block = [];
    rtl = 0;
    latin = 0;
    opensRtl = null;
  };

  rowTexts.forEach((raw, y) => {
    const text = String(raw || '');
    const r = count(text, RTL_LETTERS);
    const l = count(text, LATIN_LETTERS);
    // A row with no letters at all (blank, or a drawn line) ends the block.
    if (r + l === 0) {
      close();
      return;
    }
    if (opensRtl === null) {
      const first = text.match(FIRST_LETTER);
      opensRtl = !!first && RTL_ONE.test(first[0]);
    }
    block.push(y);
    rtl += r;
    latin += l;
  });
  close();
  return out;
}

// The text that decides the direction of the line you type on.
//
// `typed` is what you wrote (everything on the row that is not dimmed), `full`
// is the whole row. Claude Code shows a dimmed suggestion for your next message
// while the line is still empty. What you wrote always wins: an Arabic
// suggestion must not flip a line you are typing English on. But while you have
// written nothing, the suggestion is all there is to read, so it sets the
// direction. An Arabic suggestion then starts at the right edge with the cursor
// next to it, where your own Arabic would start, instead of leaving the cursor
// stranded in the middle of the row.
function promptLineText(typed, full) {
  return FIRST_LETTER.test(String(typed || '')) ? typed : full;
}

module.exports = { rtlRows, promptLineText };
