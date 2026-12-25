# Trang nhóm theo kiểu 3D Pocket World (12/2026)

Ảnh trước (`before/`) và sau (`after/`) khi thiết kế lại trang nhóm bạn, nhóm gia đình, Xưởng hành tinh,
menu hành tinh và màn 3D cho đồng bộ với bản gốc `xuankhanh1612/3DPocketWorldTerrarium`.

Chụp bằng dữ liệu giả, không cần database:

```bash
npx next build && npx next start -p 3320 &
SHOT_BASE=http://localhost:3320 node tools/screens/group-shots.cjs docs/screens/group-redesign/after \
  friends:group@phone friends:group@desktop~dark family:group@desktop!full friends:planet@phone \
  friends:group@desktop+menu=view friends:group@desktop+3d
```

`friends`/`family`, trang `group | planet | story | list`, cỡ `phone` (390×844) hoặc `desktop` (1440×900),
`~dark` chế độ tối, `!full` cả trang, `+3d` mở 3D, `+menu=<id>` mở một menu. Dữ liệu ở
`tools/screens/group-fixtures.ts` (tên và số đều bịa).
