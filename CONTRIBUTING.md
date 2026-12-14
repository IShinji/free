# 投稿 / Contributing

想补充一个有免费额度的资源？

1. 编辑 [`data/resources.json`](data/resources.json)，按已有条目的格式加一条（中英文描述与额度都要写，链接用 https）；或运行 `bun run add` 按提示填写。
2. 运行 `bun run readme` 更新 README，`bun test` 校验数据。
3. 提交 PR，并在描述里附上你查证额度的官网链接。

`verified` 只在你核对过官网后填写；没核对就省略。

Add a resource by editing `data/resources.json` (both `zh` and `en` text required, https links only), run `bun run readme`, then open a PR with a link to the official pricing page.
