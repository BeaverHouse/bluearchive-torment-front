# BA Torment design principles

BA Torment is a fan site for Blue Archive's Total Assault and Grand Assault. It is drawn as the
records room of Schale: the teacher reads, at a desk terminal, what Arona filed. The controls are
the game's leaning slabs, and what they open is paper: sheets, ruled lists and clipped files. The
game shows its menus as slabs over the sky; the site keeps the slabs for what is pressed and
gives what is read to paper, which the game uses only for its student list and its recruitment
papers. That is where the site differs from the game it follows.

This is a draft. `docs/preview.html` draws the home page, the party search, a raid's summary, the
student list, the talk with Arona and a record of hers from it, and a sheet of every part.

## Source and consumer

`systems/batorment/tokens.json` owns every color, size and shadow.
`platforms/web/styles/components.css` owns every part. `node systems/batorment/scripts/sync.mjs`
will distribute them to `web-batorment` once the draft is accepted; until then the site is
unchanged.

## One part, one look

A part has one definition and one look wherever it stands. A page never restyles a part and never
draws its own version of one.

| Part | Class | Used for |
| --- | --- | --- |
| Key | `ba-key` | A command: a white leaning slab on a hard shadow, which it sinks onto when pressed |
| Main key | `ba-key[data-tone=primary]` | The command a page is for, in the blue of the game's OK |
| Marked key | `ba-key[data-tone=accent]` | The one command a page wants most, in the game's yellow |
| Warning key | `ba-key[data-tone=danger]` | A command that throws something away |
| Square key | `ba-key-square` | A command that is one mark and no words; it stands square |
| Flat mark | `ba-flat` | A mark with no body, such as the header's language and brightness |
| Round key | `ba-round` | Back, at the start of a page reached from another |
| Tabs | `ba-tabs`, `ba-tab` | Choices of which one is in view; the chosen one is dark with yellow words |
| Slab | `ba-slab` | The dark label that names what stands under it |
| Value | `ba-value` | A number that matters, such as a score, on a dark bar |
| Cell | `ba-cell` | A count kept in view beside what spends it, such as Pyroxene by the talk with Arona |
| Tag | `ba-tag` | A short word about a student or a raid; `data-type` gives an attack its color |
| Field, tick | `ba-field`, `ba-check` | Where a person types; one thing wanted or not |
| Group | `ba-group`, `ba-label` | A name over what it names |
| Page | `ba-page`, `ba-main`, `ba-shell`, `ba-stack`, `ba-row` | The sky, the width of what a page holds, a filter beside its list |
| Header | `ba-band`, `ba-heading` | One straight bar: the key that opens the side menu, the language and the brightness; a page's name underlined in yellow |
| Sheet | `ba-sheet`, `ba-strip`, `ba-body` | One white surface with a pale strip that names it |
| Ruled sheet | `ba-ruled`, `ba-rows` | Notebook lines under a list; rows parted by a line and never boxed |
| File | `ba-file`, `ba-tabmark` | A record Arona filed: a sheet with a folder's tab and a clip |
| Prose | `ba-prose` | A record read at length, set from markdown: headings and lists |
| Table | `ba-table` | Rows of names and numbers on ruled lines |
| Report | `ba-lead`, `ba-figures`, `ba-note`, `ba-columns` | A report's opening words by its writer's face, its numbers, a remark on a finding, its findings side by side |
| Fold | `ba-fold` | What a report holds for the few who want it: its name and gist on one line, opening in place |
| Bar | `ba-bar` | Shares of one whole, such as how many parties a clear took |
| Picture | `ba-frame` | A video's shot or an illustration, on a portrait's hard shadow |
| Portraits | `ba-portraits`, `ba-portrait` | Students: the portrait over the name |
| Way | `ba-ways`, `ba-way` | A way on from the home page, a leaning panel |
| Talk | `ba-talk`, `ba-bubble`, `ba-compose`, `ba-send` | The talk with Arona, as MomoTalk sets it |
| Notice, footer | `ba-notice`, `ba-foot` | A line of news on a pale straight strip; the site's links out |

A slab keeps its words upright: the element holds the words and its `::before` is the leaning
body, at one angle, `--slant`, everywhere.

## Where the look comes from

| Seen | Taken as |
| --- | --- |
| The yellow line under a screen's name, and the round back key at its corner | `ba-heading`, `ba-round` |
| ALL / STRIKER / SPECIAL, and the shop's categories: leaning tabs, the chosen one dark with yellow italic words | `ba-tabs` |
| The dark bars under shop items and rewards (`x10000`) | `ba-value`, `ba-slab` |
| The OK key in blue and the ten-pull key in yellow | The two tones of `ba-key` |
| The student list on faintly ruled notebook paper | `ba-ruled`, `ba-rows` |
| The recruitment papers: a Schale document held by a paper clip | `ba-file` |
| The story screen's leaning chapter panels | `ba-way` |
| The sky and the triangles behind every menu and banner | `ba-page` |
| MomoTalk: slate bubbles by a round face, the teacher's in blue | `ba-talk` |
| The Korean server's face, Gyeonggi Cheonnyeon Title | Headings, names, numbers and keys |
| Schale DB's attack colors | `ba-tag[data-type]` and nothing else |
| Tiny Clover and AE Check | Filled shapes instead of outlined boxes; one sheet, never a sheet in a sheet |

## Rules

- The system changes how the site looks and never where a thing is. Every control, link, number
  and section stays where the live site has it, on a wide window and on a narrow one, with the
  name the site gives it: players complain each time a thing they use moves. A page is redrawn
  only where the result is easier for a player in every respect; a change that costs any player
  anything waits for Austin's order or becomes a setting. Before a page is drawn, its live
  captures at 1280px and 390px are laid beside the draft and every difference of place is
  removed.
- The site borrows the game's manner and reproduces none of its screens. The publisher's guide
  for fan work forbids what could be mistaken for its own content, so no page copies a game
  screen whole: the header is the site's own straight bar, a picture has no tablet frame, and
  the footer says it is an unofficial fan site.
- What is pressed with words leans; what is read stands straight. A sheet, a file, a field, a
  tick box and a portrait have square sides, and so does a key that holds one mark: a mark in a
  leaning box reads as crooked. A selector is a field: it shows what was picked, so it lies
  flat with a field's edge and never stands on a key's shadow. A leaning key is drawn inside
  its own box, so its corners touch the box's sides and no edge beside it cuts them.
- A command, a field and a selector are one height, the control height, on every page. No
  page picks a smaller or a larger one.
- A mark beside words takes its size from those words and stands on their line. No page gives
  a mark a size of its own.
- A map of shares is one blue, deeper the more a cell took.
- A figure that matters, such as a score or a rank, is the size of a heading wherever it
  stands, upright.
- A name is never cut: a student's name wraps under the portrait.
- A notice and a label never look alike. A label is a dark slab; a notice is a pale strip.
- Room shows what belongs together: 4 to 8px inside a group, 16px between groups on one sheet,
  24px between sheets and 40px between a page's sections. What answers a message, such as its
  sources, hangs under that message at the first of these.
- Yellow marks one thing in view: the chosen tab, the name of the page, the command wanted most.
- A sheet never holds a sheet. Inside one, a strip, a ruled line or room parts things.
- A raid's summary is one page Arona hands in, never a column of blocks. It opens with her
  briefing, always in view, the point marked in yellow; then come the site's own sections in
  the site's own order and names. The three kinds of key student show together and none hides
  behind a tab. What Arona remarks on a section is a note on the margin's yellow line, never a
  chat bubble. The special clears and the detail stay folds, and a fold's closed line says
  what it holds.
- A record longer than a window gains its contents beside it on a wide window.
- The party card is `ba-party`: one sheet with the standing over a row of six students for each
  team, parted by ruled lines and never by boxes.
- The four attack colors mean those attacks. No other part uses them. STRIKER red and SPECIAL
  blue mean those roles.
- Headings, names, numbers and keys are set in the game's face; text read at length is the
  device's own sans-serif. The site serves its own copy of the face.
- The talk with Arona keeps MomoTalk's bubbles and takes nothing else of MomoTalk: no pink bar.
- No artwork is taken from the publisher beyond what the site already serves. The sky, the
  triangles and the clip are drawn in CSS.
- A list's pagination stays in view under the header while the list scrolls.
- Nothing decorative takes room from the content.

## Open questions for the draft

- Where the season trends go once they leave the party page's tabs: the proposal is one record
  at the head of the archive's season reports.

## Research

- [GameUI Lab's study of Blue Archive](https://uidesign.chodoiilife.com/blue-arc-things/) names
  the look as flat design with light skeuomorphism, measures the type sizes, and shows the header,
  the student list on ruled paper, MomoTalk, the shop and the recruitment papers.
- [Nexon's guide to using its games' IP](https://m.nexon.com/terms/743) asks fan work to name
  its source and forbids work that could be mistaken for official content. Korean
  [case notes on game interfaces](https://www.kdce.or.kr/columns/Jsv7xB9iOYTcT7V1I5RO) place a
  shape, a color or a layout idea outside copyright and a screen's concrete drawing inside it.
- [The game's store pictures](https://play.google.com/store/apps/details?id=com.nexon.bluearchive)
  show the story screen's leaning panels and the captions on triangles.
- [The official Korean site](https://bluearchive.nexon.com/home) shows the sky, the classroom and
  white panels on it.
- [Namu Wiki on the game's faces](https://namu.wiki/w/%EB%B8%94%EB%A3%A8%20%EC%95%84%EC%B9%B4%EC%9D%B4%EB%B8%8C)
  and [a players' thread](https://m.dcinside.com/board/projectmx/10376867) name the Korean
  server's face as Gyeonggi Cheonnyeon Title;
  [its license](https://www.sandollcloud.com/free-font/16053/GyeonggiTitle) allows web embedding
  and forbids only selling the font itself.
- [Schale DB](https://schaledb.com/student) is the fan site players know: portraits with a name
  bar, pill filters and the attack colors.
- [The U1805 MomoTalk editor](https://github.com/U1805/momotalk) and the Moegirl `MomoTalkPro`
  template give MomoTalk's bubble colors.
- [A fan calendar restyled after the game](https://github.com/katagaki/blue-archive-birthdays/pull/2)
  lists what players read as the game's look: sky blue and white, leaning buttons, a yellow key,
  bold italic headings.
- [A catalog of AI-made defaults](https://github.com/Laith0003/ux-skill/wiki/Anti-AI-slop-ban-list)
  and [a designer's guide to them](https://world.hey.com/kostac/spot-the-slop-a-ui-designer-s-guide-to-fixing-ai-defaults-4c448c9c)
  name what the site had: a grid of identical rounded cards with an icon, a heading and a line.
- [XCOM's after action report](https://temp.ufopaedia.org/After_Action_Report_(EU2012)) and
  [players on Warframe's results screen](https://forums.warframe.com/topic/1213074-feedback-on-the-new-ui/page/5/)
  are why a report shows its results at once and hides none behind a press;
  [a one-page report's order](https://www.jeffbullas.com/thread/how-can-i-use-ai-to-turn-industry-reports-into-clear-executive-one-pagers/)
  is a headline, a few numbers, then findings by weight.
- [W3C on use of color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html) is why the
  chosen tab differs in fill as well as hue.
