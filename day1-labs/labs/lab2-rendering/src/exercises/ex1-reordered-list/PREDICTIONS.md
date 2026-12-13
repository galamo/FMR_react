# Predict before you click

Fill in the **Predicted** column first. Then run the demo with the render timeline open and fill in **Actual**.

Setup: the list is sorted by name. You typed `12` next to **USB-C Cable 2m**.

| Action | Predicted | Actual |
|---|---|---|
| Typing one character in a row: which components render? | | |
| Clicking "Sort by stock": does `RestockList` render? How many `RestockRow`s render? | | |
| …do any rows **unmount / mount**? | | |
| …after sorting, which product shows `12`? | | |
| Why? Which three things does React compare to decide "same component instance"? | | |

## After the fix

| Action | Predicted | Actual |
|---|---|---|
| Clicking "Sort by stock": how many `RestockRow`s render? | | |
| …do any rows unmount / mount? | | |
| …which product shows `12`? | | |

**In one sentence:** what does a `key` tell React?

>
