import license from '../references/data/LICENSE-MIT.txt?url&no-inline'

export function About() {
  return (
    <article className="about">
      <p className="lede">
        Colorways is an independent reading of Sanzo Wada’s <i>A Dictionary of Color Combinations</i>,
        Volume I.
      </p>
      <h3>A short history</h3>
      <p>
        Wada worked as an artist and a costume designer for stage and film. In 1927, he founded the Japan
        Standard Color Association.{' '}
        <a href="https://en.seigensha.com/books/978-4-86152-247-5/">Seigensha, Volume I</a>
      </p>
      <p>
        The original collection appeared in 1933–1934. In 2010, Seigensha reissued it as{' '}
        <i>A Dictionary of Color Combinations</i>.{' '}
        <a href="https://en.seigensha.com/books/978-4-86152-772-2/">Seigensha, Volume II</a>
      </p>
      <h3>Reading this edition</h3>
      <p>
        The numbered combinations come from the dictionary. Titles, notes, groups, geometric compositions
        and colour proportions are Colorways interpretations. Today rotates through the collection by
        local calendar day. Surprise me picks a different combination from the full book. Remix redraws
        the same colours. Open Motions to choose from 24 studies, or switch the index to Swatches to
        compare colours side by side. Copy link keeps the composition you chose. Bookmarks stay in this
        browser.
      </p>
      <p>
        Drag the ruler between the arrows, or scroll across it, to move through the book. Tap the
        Colorways logo to replay the cover and return to your place. Choose Light or Dark in the header,
        or leave it on System to follow your device. The palette colours stay the same.
      </p>
      <h3>Sources &amp; credits</h3>
      <p>
        Dain M. Blodorn Kim digitised the colours. Matt DesLauriers corrected the data and converted the
        values to RGB. These screen colours approximate the printed inks. Some spellings are regularised
        for display. Original names remain searchable and appear in the downloads.
      </p>
      <p>
        <a href="https://github.com/mattdesl/dictionary-of-colour-combinations">Digital collection</a> ·{' '}
        <a href={license}>MIT licence</a>
      </p>
      <p>
        Set in <a href="fonts/newsreader-OFL.txt">Newsreader</a> and{' '}
        <a href="fonts/inter-OFL.txt">Inter</a>, under the SIL Open Font License.
      </p>
      <p>
        <a
          className="creator-support"
          href="https://buymeachai.in/jayanand.jayakumar"
          target="_blank"
          rel="noopener noreferrer"
        >
          Buy Me a chai <span aria-hidden="true">↗</span>
        </a>
      </p>
    </article>
  )
}
