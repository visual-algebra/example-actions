# Group action explorer

[Launch Group action explorer](https://visual-algebra.github.io/example-actions/) to explore actions on elements, subgroups, and cosets.

Open [index.html](index.html) directly in a browser, or use the [single-file edition](dist/Group%20action%20explorer.html). Both work offline. Each home card has a featured action and two starter examples. **More** expands the rest of that action’s examples. Browse all 80 nonabelian groups from Small group explorer by family or order and select a group to open its subgroup lattice. Choose **Home** to return.

## Saving a diagram

**Zoom to subgroup…** centers and highlights a subgroup without changing the action. **View TikZ** opens the complete diagram’s code, including areas outside the zoomed view. Choose **Generic TikZ** (the default) for documents using `tikz` and `amssymb`, or **visualalgebra.sty** for the package’s notation, edge styles and colors. Choose **Download visualalgebra.sty** in that format to save v0.2 beside your document, then add `\usepackage{visualalgebra}` to the preamble. The app remembers the format until you reload the page. **Copy TikZ** and **Download standalone .tex** both use the selected format.

## Saving an animation

The **Animations** section of a coset graph groups the playback controls. **Collapse Cayley graph**, **Cosets → conjugates**, and **Change representative** each open a player with a separate export. Change representative appears when the subgroup has distinct conjugates.

Click an element on the switchboard to play its permutation. **Replay** repeats that move. **Compose two moves** compares two successive permutations with their product on the orbit of a point you choose. Swap the moves to test the effect of changing their order. In the export dialog, **Play preview** shows the recording before you choose a format. In an animation window, **Export** offers the full map in the current playback direction. After a switchboard move or a shoebox collection finishes, **Export** appears in the diagram that moved. Each comparison panel keeps its own recording. The download starts when you choose a format. Choose **MP4 video** for full HD playback or **Animated GIF** for a continuous loop. MP4 appears when the browser can encode H.264. The browser creates the file locally, including in the standalone edition.

## Getting started

- **Groups** opens the catalogue. Use the four tabs beside a group to change its action. **Left-to-right** or **Right-to-left** explains how to read products and lets you switch conventions. **Examples** has four expandable sections with the same 60 examples as the home cards, plus a link to comparisons.
- **Conjugation** opens with one box per conjugacy class. Press a switchboard button to trace its permutation. A loop marks a fixed element, a plain line swaps two elements, and arrows follow longer cycles. Hover over an element to see its image. Generator arrows remain visible. **Solo** isolates the selected permutation. **Reset** or Escape clears the selection.
- In **Display**, turn off **Conjugacy class borders** to keep the same arrangement without the lines. Use **By orbit** in the layout menu to see the circular diagrams.
- Hover over a group button to see the points it fixes. Press the button to play the permutation. **Cycles** includes singleton cycles.
- Hover over a point to see its stabilizer. Click to pin the point and press Escape to clear. Hover over a table cell to see the image and the cycle length.
- Colored arrows show generator steps. An undirected colored edge exchanges its endpoints. Choose a generator in the legend to hide its edges or choose **Edit** to change the generating set. **Display** controls labels and loops.
- **Pop out** opens a full-window diagram in a new tab with the current group, action, labels, generators and orbit selection. Zoom in or choose **Full app** to return to the explorer. The expand button opens a larger diagram in the current tab. Dense lattices open zoomed in. Use **Fit lattice** to see every level or **Zoom to subgroup…** to center a label. Focus on one orbit to simplify the graph. The table, kernel and fixed point counts always describe the whole action.
- From Home, **Compare** offers five ready-made comparisons. Try **Dic₆ and D₆** and compare the orders of the blue generators. From a single action, **Compare** copies the current example. Change either group or either action. When the groups match, **Linked** synchronizes the switchboards.
- On a lattice with a conjugacy class of at least four subgroups, try **Untangle red** or **Untangle blue**. These arrange subgroups within each class in cycles of the chosen generator. For example, in [D₇](index.html#D7/subgroups), compare following the red 7-cycle with placing the blue exchange partners side by side.
- For dicyclic groups, try **Blue 4-cycles** in Multiplication or Cosets. The four spokes show how the red generator connects the blue cycles.

## Four actions

The default is a right action. Pressing the buttons for a and then b applies ab. Use the header to switch to a left action, where the product is ba.

| Tab | Right action | Stabilizer | Kernel |
| --- | --- | --- | --- |
| Multiplication | x ↦ xg | Trivial | Trivial |
| Conjugation | x ↦ g⁻¹xg | Centralizer of x | Center |
| Subgroups | H ↦ g⁻¹Hg | Normalizer of H | Intersection of all normalizers |
| Cosets | Hx ↦ Hxg | x⁻¹Hx | Intersection of all conjugates of H |

A checkmark means that the row button fixes the column point. Read a row to see the fixator of a button and a column to see the stabilizer of a point. A full row belongs to the kernel. A full column is a global fixed point. The order table gives the cycle length through each point. The margins count checks or ones.

## Four classroom explorations

### The six faces of a cube

Choose **Full cube symmetry group** in Examples, or open [the six-face action](index.html#S4xC2/cosets/h23). The 24 rotations and their products with central inversion c form the full group S₄ × C₂ of order 48. Select **Signed coordinates** in Display to read the three mirror generators. The reflection s negates the first coordinate, t exchanges the first two, and u exchanges the last two.

The subgroup H = ⟨s,t⟩ fixes the +z face. The six cosets correspond to the six faces. Under **Cosets → conjugates**, opposite faces merge in pairs, one pair per coordinate axis. The blue pair lies in the normalizer, and the other two pairs are red. Try ⟨t,u⟩ for the eight vertices. Use **Zoom to subgroup…** to pan the 98-node lattice or **Fit lattice** for an overview.

### Collect the blue boxes

Under **Examples**, open **Elements of D₆** and choose **Show shoeboxes**. Each diagram corresponds to one column. In the element action, a box is a left coset of ⟨x⟩ and the blue entries form the centralizer of x. In the subgroup action, a box is a left coset of H and the blue entries form its normalizer.

Choose **Collect orbit** to gather the blue blocks in one orbit, or **Collect blue boxes** to work through them all. Each group of conjugate points contributes exactly |orb(s)| · |stab(s)| = |G| entries. The 72 blue entries in D₆ fill six whole boxes. Each orbit keeps all its red blocks too. Count the blue box and the red boxes together to read the index of the centralizer or normalizer. Choose **Restore partitions** to start again.

### Connect two actions

Open the A₄ example **Six cosets, three conjugates**. Select a subgroup H in the lattice or use the classes menu to choose one representative per conjugacy class. Dashed outlines group conjugate subgroups, which give isomorphic coset actions. Toggle the outlines with **Conjugacy classes**.

Select **Cayley graph** to see the coset partition. **Collapse Cayley graph** merges the vertices of each right coset. Both this animation and **Cosets → conjugates** open paused. Press **Play**, reverse the animation or drag the slider.

**Cosets → conjugates** sends Hx to x⁻¹Hx. There are [G : N_G(H)] fibers, each of size [N_G(H) : H]. Each is an orbit under the symmetries of the coset action. Try H of order three, a subgroup of order two, and the normal Klein four-subgroup. The maps are respectively one-to-one, two-to-one and three-to-one.

In either conjugation action, choose **View orbit as cosets**. The base subgroup is the stabilizer of the chosen point. In the element action, **x ↦ ⟨x⟩** also maps elements to the cyclic subgroups they generate.

### Compare the symmetries

Open **Compare examples side by side** in Examples and select **D₃ × C₄ and S₄**. Each action has twelve cosets. The lattice highlights the interval from H to its normalizer, which is isomorphic to the subgroup lattice of N_G(H)/H. A coset is blue exactly when it lies in the normalizer. These are precisely the possible images of H under a G-set automorphism.

Choose **Play a symmetry**. The action of D₃ × C₄ has a symmetry of order four. For S₄ every nonidentity symmetry has order two. For right actions and n in the normalizer, the symmetry Hx ↦ Hnx commutes with every group button. All arrows are computed from the group product.

## Development

The group models, typography and drawing coordinates are adapted from the companion Small group explorer. The local KaTeX fonts include their [license](fonts/LICENSE).

- `actions.js` computes permutations, stabilizers, fixed sets, coset maps, normalizer quotients and shoebox partitions.
- `draw.js` lays out the interactive SVGs. For coset diagrams, keep inner loops facing the open center when possible. Check the curves against neighboring arrows, nodes and loops in the shared routing code. The six loops in [Q₈ ⋊ C₂₇ acting on cosets of ⟨is⁹⟩](index.html#Q8rtC27/cosets/h15) illustrate this rule. `app.js` connects the panels and animations.
- The 29 additional groups use the same Small Groups snapshot as Isomorphism Theorems. `node sync-layouts.cjs --check` compares `layouts.js` to the sibling Small Groups project. Run `node sync-layouts.cjs` to refresh it intentionally. The original 51 groups retain their existing action layouts.
- `node portable.cjs` rebuilds the standalone HTML file.
- `node --test test/algebra.test.cjs` checks the groups and actions on both sides, including 1,203 representative coset actions per side.
- `node test/lattice-audit.cjs` checks the default subgroup action diagrams for the 29 added groups, Q₃₂ and D₁₆ in both directions, sampling curves for label contacts and long overlaps.
- `node test/browser.cjs` checks the source and single-file versions with Playwright and Chrome.
