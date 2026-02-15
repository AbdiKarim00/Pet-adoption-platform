import React from 'react';

export default function TermsOfService() {
    return (
        <div className="max-w-4xl mx-auto px-4 py-12">
            <h1 className="text-3xl font-bold mb-8">Terms of Service</h1>

            <section className="mb-8">
                <h2 className="text-2xl font-semibold mb-4 text-emerald-700">1. Agreement to Terms</h2>
                <p className="mb-4">
                    By accessing PawsConnect Kenya, you agree to be bound by these Terms of Service. If you do not agree to these terms, please do not use our service.
                </p>
            </section>

            <section className="mb-8">
                <h2 className="text-2xl font-semibold mb-4 text-emerald-700">2. Use of Service</h2>
                <p className="mb-4">
                    PawsConnect Kenya is a platform for animal welfare and pet adoption in Kenya. You agree to use the platform only for lawful purposes and in accordance with these terms.
                </p>
            </section>

            <section className="mb-8">
                <h2 className="text-2xl font-semibold mb-4 text-emerald-700">3. User Accounts</h2>
                <p className="mb-4">
                    When you create an account using social login (Facebook/Google), you are responsible for maintaining the security of your account. You must notify us immediately of any unauthorized use.
                </p>
            </section>

            <section className="mb-8">
                <h2 className="text-2xl font-semibold mb-4 text-emerald-700">4. Limitation of Liability</h2>
                <p className="mb-4">
                    PawsConnect Kenya shall not be liable for any indirect, incidental, or consequential damages resulting from your use of the platform.
                </p>
            </section>

            <section className="mb-8">
                <h2 className="text-2xl font-semibold mb-4 text-emerald-700">5. Changes to Terms</h2>
                <p>
                    We reserve the right to modify these terms at any time. Your continued use of the platform after changes are posted constitutes acceptance of the new terms.
                </p>
            </section>

            <div className="mt-12 text-sm text-gray-500">
                Last updated: February 12, 2026
            </div>
        </div>
    );
}
