# Class Diagram — Bakul Souvenir

Kode PlantUML: [`class-diagram.puml`](./class-diagram.puml). Render: [`class-diagram.png`](./class-diagram.png).

Diagram memakai model nyata dari [`prisma/schema.prisma`](../prisma/schema.prisma): katalog, filter, admin session, pesanan Midtrans, dan konten beranda.

Gaya mengikuti [`image.png`](./image.png): stereotype, tiga kompartemen class, atribut private (`-`), operasi public (`+`), border teal, garis abu-abu, serta relasi dengan kardinalitas dan komposisi.

## Render

```powershell
java -jar "$env:TEMP\puml\plantuml.jar" -tpng docs/class-diagram.puml
```
