function Contact() {
  return (
    <div className="bg-cream min-h-[70vh] px-4 py-16">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-12">
          <p className="text-emerald uppercase tracking-[0.25em] text-xs font-bold mb-3">
            Eliana Shop
          </p>

          <h1 className="text-4xl md:text-5xl font-bold text-forest mb-4">
            Contactez-nous
          </h1>

          <p className="text-gray-600 max-w-xl mx-auto leading-relaxed">
            Une question sur un article ou une commande ? Notre équipe est à votre
            disposition pour vous accompagner.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-white rounded-3xl p-8 border border-sage shadow-sm">
            <div className="w-14 h-14 rounded-2xl bg-sage flex items-center justify-center text-2xl mb-6">
              💬
            </div>

            <h2 className="text-xl font-bold text-forest mb-3">
              WhatsApp
            </h2>

            <p className="text-gray-600 mb-5 leading-relaxed">
              Contactez-nous directement pour vos questions, commandes et demandes
              d'informations.
            </p>

            <p className="text-dark font-semibold mb-6">
              +225 05 06 80 41 74
            </p>

            <a
              href="https://wa.me/2250506804174"
              target="_blank"
              rel="noreferrer"
              className="inline-block bg-forest hover:bg-emerald text-white px-6 py-3 rounded-xl font-semibold transition-colors"
            >
              Discuter sur WhatsApp
            </a>
          </div>

          <div className="bg-forest rounded-3xl p-8 text-white shadow-sm">
            <div className="w-14 h-14 rounded-2xl bg-white/10 flex items-center justify-center text-2xl mb-6">
              🕒
            </div>

            <h2 className="text-xl font-bold mb-3">
              Nos horaires
            </h2>

            <p className="text-white/75 mb-7 leading-relaxed">
              Nous sommes disponibles pour répondre à vos demandes pendant nos
              heures d'ouverture.
            </p>

            <div className="border-t border-white/20 pt-5">
              <div className="flex justify-between items-center gap-4">
                <span className="text-white/75">Lundi au samedi</span>
                <span className="font-semibold">8h – 18h</span>
                <span className="text-white/75">Dimanche</span>
                <span className="font-semibold">8h – 15h</span>
              </div>

              <p className="text-sm text-white/60 mt-4">
                Nous serons ravis de vous répondre.
              </p>
            </div>
          </div>
        </div>

        <div className="text-center mt-12">
          <p className="text-forest font-medium">
            Eliana Shop — L'élégance au quotidien.
          </p>
        </div>
      </div>
    </div>
  );
}

export default Contact;