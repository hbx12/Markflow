# Copy controls

Copy is opt-in. Pass the boolean prop `copy` to Markflow for both code and tables, or configure each kind. The host still owns whole-message copy.

## Enable and localize {#enable}

Save **CopyReply.jsx** beside main.jsx. Import CopyReply and use it in place of Markflow with the same document. Try a closed js fence and a table. Expect an Arabic label on each button.

{{sample:CopyReply.jsx}}

Add codeHeader to Markflow to place the button beside a declared language. For whole-message copy, bind a host button to `doc.source` at activation. This includes the fence, language and any fence metadata.

## Which bytes reach the clipboard? {#snapshot}

- Code uses `block.data.value` at activation, including available code during streaming. Fence markers, language tags, filenames, line numbers and syntax colors stay out. Empty code disables the button.

- Tables copy `block.raw`, preserving Markdown row order, alignment syntax and escapes. Use `document.source` to copy the full received message. Only top-level default views are eligible. Headless, basic, literal fallback and rendered diagrams add no controls.

## Customize behavior {#options}

Set code or table to false independently. locale defaults to en and also accepts ar. labels overrides any key in [CopyOptions](#docs/react/types). Return a decorative icon from renderIcon(kind, copied). Keep the button name meaningful.

The browser clipboard needs a secure context and user activation. A trusted writeText(text, kind) can replace it. Throw or reject on failure to show a read-only manual snapshot. The polite status distinguishes an earlier copy if the stream advances. Disable copy before redacting content in a custom view.
