<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/drive/1xo73smdVcSzynNmSGdeIw7nt37HVox5S

## Run Locally

**Prerequisites:** Node.js

1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`

## Deploy to Netlify

**Prerequisites:** Netlify hesabı ve GitHub/GitLab/Bitbucket repository

### Yöntem 1: Netlify CLI ile

1. Netlify CLI'yi yükleyin:

   ```bash
   npm install -g netlify-cli
   ```

2. Netlify'a giriş yapın:

   ```bash
   netlify login
   ```

3. Projeyi deploy edin:
   ```bash
   netlify deploy --prod
   ```

### Yöntem 2: Netlify Web Arayüzü ile

1. [Netlify](https://app.netlify.com) hesabınıza giriş yapın
2. "Add new site" > "Import an existing project" seçin
3. Repository'nizi bağlayın (GitHub/GitLab/Bitbucket)
4. Build ayarları:
   - **Build command:** `npm run build`
   - **Publish directory:** `dist`
5. Environment variables ekleyin:
   - Site settings > Environment variables
   - `GEMINI_API_KEY` değişkenini ekleyin ve değerini girin
6. "Deploy site" butonuna tıklayın

## GEMINI_API_KEY Nasıl Alınır?

Google Gemini API anahtarınızı almak için:

1. **[Google AI Studio](https://aistudio.google.com/)** adresine gidin
2. Google hesabınızla giriş yapın
3. Sayfanın üst kısmında **"Get API Key"** butonuna tıklayın
   - Eğer görünmüyorsa, hesap adınızın yanındaki menü butonuna tıklayıp **"Get API Key"** seçeneğini bulun
4. **"Create API Key"** butonuna tıklayın
5. Yeni bir proje oluşturun veya mevcut bir projeyi seçin
6. API anahtarınız oluşturulacak - **Bu anahtarı kopyalayın ve güvenli bir yerde saklayın**
   - ⚠️ **Önemli:** Bu anahtarı daha sonra tekrar göremezsiniz, bu yüzden mutlaka kopyalayın!

### API Key'i Kullanma

- **Yerel geliştirme için:** `.env.local` dosyası oluşturun ve içine `GEMINI_API_KEY=buraya_anahtarınızı_yapıştırın` yazın
- **Netlify için:** Site settings > Environment variables bölümüne `GEMINI_API_KEY` adıyla ekleyin

### Önemli Notlar

- `GEMINI_API_KEY` environment variable'ını Netlify dashboard'da mutlaka eklemelisiniz
- `netlify.toml` dosyası otomatik olarak build ayarlarını yapılandırır
- SPA (Single Page Application) için tüm route'lar `index.html`'e yönlendirilir
