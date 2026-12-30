# Design standard

The UI framework is [shadcn/ui](https://ui.shadcn.com) on Tailwind CSS v4. This file defines how we theme and use it.

## Who it is for

Alliance leaders and officers, often on a phone with the game open. Each screen should answer one of two questions:

- What is the alliance doing today?
- Which members need attention?

## Principles

1. **Show the week.** The week strip (below) is the one distinctive element. Everything around it stays plain.
2. **Amber means now.** Use it only for the current event or day. Never use it for buttons, warnings or decoration.
3. **Prefer rows to cards.** Members, events and contributions are lists people compare. Use a card only for a self-contained object, such as the login form.
4. **Never rely on color alone.** Pair every status color with a word or icon.

## Color

Use semantic classes such as `bg-primary` and `text-muted-foreground`. Do not use raw palette classes (`zinc-500`), hex values or `dark:` color overrides in components.

| Token | Light | Dark | Use |
| --- | --- | --- | --- |
| `background` | `#F1F5F4` | `#13252B` | Page |
| `card`, `popover` | `#FFFFFF` | `#1B3138` | Raised or floating surfaces |
| `muted`, `secondary`, `accent` | `#E3EAE8` | `#253E46` | Hover, selected rows, quiet fills |
| `foreground` | `#16282E` | `#E6EEEC` | Text |
| `muted-foreground` | `#4C6067` | `#A3B7BB` | Supporting text |
| `primary`, `ring` | `#12616B` | `#7CC7CC` | Main action, links, focus |
| `primary-foreground` | `#FFFFFF` | `#13252B` | Text on primary |
| `destructive` | `#B3322B` | `#FF9A8F` | Errors and removal |
| `border` | `#CBD6D4` | `#34505A` | Dividers |
| `input` | `#7A8D92` | `#6F8A91` | Form control outlines |
| `now` | `#F2B632` | `#F2B632` | Current event or day |
| `now-foreground` | `#16282E` | `#16282E` | Text on `now` |

`secondary-foreground`, `accent-foreground`, `card-foreground` and `popover-foreground` match `foreground`. Sidebar tokens reuse these values: `sidebar` is `background`, and the active item is `muted` with `foreground` text.

`now` is our addition to the shadcn tokens. Text pairs must meet 4.5:1 contrast, and control outlines 3:1. Check any new pair in both themes.

The theme follows the operating system. There is no theme switch.

## Type

- **Sofia Sans** for all interface text. It covers Latin, Cyrillic and Greek; system fonts handle other scripts in player names.
- **Sofia Sans Condensed** for numeric table columns and the week strip only.

| Role | Size / line height | Weight |
| --- | --- | --- |
| Page title | 28 / 32 px | 700 |
| Section title | 20 / 28 px | 650 |
| Body and inputs | 16 / 24 px | 400 |
| Table cells and buttons | 15 / 20 px | 400, buttons 600 |
| Supporting text | 14 / 20 px | 400 |

Nothing goes below 14 px. Use sentence case everywhere, keep prose under 70 characters per line, and add `tabular-nums` to figures.

## Layout

- Left-align text. Right-align numeric columns and their headers.
- Use the 4 px spacing scale: 8 within a group, 16 between related items, 32 between sections.
- Page padding is 16 px on phones and 32 px from `md` up.
- Navigation is a 224 px sidebar from `md` up and a shadcn sheet below it.
- Touch targets are at least 44 px high on phones. Controls are 36 px from `md` up.
- Radius follows hierarchy: 4 px for badges, 6 px for controls, 10 px for cards and dialogs. Table rows and the week strip are square.
- Only floating elements (popovers, sheets, dialogs) have shadows.

```text
┌───────────┬──────────────────────────────────────────┐
│ Dashboard │ Dashboard                                │
│ Members   │ ┌─────┬─────┬─────┬─────┬─────┬─────┬───┐ │
│ Events    │ │ Mon │ Tue │▓Wed▓│ Thu │ Fri │ Sat │Sun│ │
│ Trackers  │ └─────┴─────┴─────┴─────┴─────┴─────┴───┘ │
│           │ Needs attention                          │
│ Log out   │ Member                 Power   Last seen │
└───────────┴──────────────────────────────────────────┘
```

## Week strip

Seven equal, joined segments, Monday to Sunday, each showing the day and its Alliance Duel theme. Today is filled with `now` and labeled "Today". Past days use `muted-foreground`.

- It appears in full on the dashboard and events pages, and nowhere else.
- On phones, show today's segment with its theme and reduce the other days to their names.
- Work out "today" in game server time, not the viewer's timezone. Show server time first and local time second.
- Take themes from schedule data. Do not hard-code them in the component.

## Components

- Add shadcn components to `src/components/ui`. Put app-specific compositions in `src/components`.
- Check shadcn before building a control or adding another UI library.
- Change appearance through tokens or variants, not one-off class overrides.
- Use Lucide icons at 16 or 20 px. Text buttons and navigation items start with one. An icon-only button needs an accessible name.

| Need | Use |
| --- | --- |
| Main action | `Button`, default variant, at most one per view |
| Other actions | `Button`, `outline` or `ghost` |
| Removal | `Button`, `destructive`, confirmed with `AlertDialog` |
| Form field | `Input` with a visible `Label`; a placeholder is not a label |
| List of short texts in a form | `Textarea` with one item per line |
| Choosing a member | `MemberCombobox`, which searches the roster by name |
| Days of a month | `Calendar`; on phones, show icons in the days and the names in a list below |
| Roster and contributions | `Table`; on phones, show the name and the one figure that matters |
| Rank (R1 to R5) | `Badge`, `outline`, always showing the text |
| Choosing one of a few icons | `ToggleGroup`, `outline`, size `icon`, with the chosen name in words |
| Tracker kind | The word "Positive", "Negative" or "Generic" with its icon; no status color |
| Result of an action | `showToast(message)`, or `showToast(message, "error")`; field errors stay beside the field |
| Loading | `Skeleton` in the shape of the content |

## Motion

Animate only in response to an action, such as opening a sheet, for 150 to 200 ms. No entrance animations or hover lifts. Respect `prefers-reduced-motion`.

## Writing

- Use the game's own terms: Alliance Duel, Arms Race, Zombie Siege, R4.
- Name the action on the button: "Add member", not "Submit". Keep the same verb in the confirmation: "Member added".
- Errors say what happened and what to do: "Wrong password. Check with an alliance officer."
- Empty screens say what belongs there and offer the next step: "No members yet. Add your first member to start the roster."
- Cut anything that repeats the title, sells the feature or fills space.

## Before merging UI work

- Works at 360 px wide, by keyboard alone, and in light and dark.
- Focus is always visible.
- Uses tokens only, with no raw colors.
- Amber appears only on what is happening now.
- Long names and non-Latin names do not break the layout.
