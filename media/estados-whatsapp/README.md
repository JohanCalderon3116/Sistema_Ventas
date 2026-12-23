# Carpeta de Multimedia para Estados de WhatsApp (Verónica)

Guarda aquí las imágenes (`.jpg`, `.png`, `.webp`, ideal vertical 9:16) o videos (`.mp4`, máx. 60 segundos) promocionales de **SoftCreate POS** y **SoftBook**.

## Subir una imagen o video al banco automático de estados

```powershell
node scripts/gestionar-estados-whatsapp.mjs subir `
  --archivo "media/estados-whatsapp/tu-imagen.jpg" `
  --producto "SoftCreate POS" `
  --titulo "Promo Cierre de Caja" `
  --texto "Controla tu negocio con SoftCreate POS. Primer mes GRATIS: 316 351 1784"
```

## Agregar un estado de texto o testimonio

```powershell
node scripts/gestionar-estados-whatsapp.mjs texto `
  --producto "SoftBook" `
  --categoria "testimonio" `
  --titulo "Testimonio Salón" `
  --color "#4C1D95" `
  --texto "Excelente agenda por WhatsApp. ¡Recomendado!"
```

## Consultar cuántos estados van este mes (máx. 100/mes)

```powershell
node scripts/gestionar-estados-whatsapp.mjs listar
```
