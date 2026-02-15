import React from 'react';

export default function PrivacyPolicy() {
    return (
        <div className="max-w-4xl mx-auto px-4 py-12">
            <h1 className="text-3xl font-bold mb-8">Privacy Policy for PawsConnect Kenya</h1>

            <section className="mb-8">
                <h2 className="text-2xl font-semibold mb-4 text-emerald-700">1. Introduction</h2>
                <p className="mb-4">
                    Welcome to PawsConnect Kenya (&quot;we,&quot; &quot;our,&quot; or &quot;us&quot;). We are committed to protecting your personal information and your right to privacy. This Privacy Policy explains how we collect, use, and disclose your information when you use our website and services.
                </p>
            </section>

            <section className="mb-8" id="deletion">
                <h2 className="text-2xl font-semibold mb-4 text-emerald-700">2. User Data Deletion Instructions</h2>
                <p className="mb-4">
                    We respect your right to control your data. If you have signed in using Facebook or Google and wish to delete your data from our platform, please follow these steps:
                </p>
                <ol className="list-decimal ml-6 space-y-2 mb-4">
                    <li>Go to your Facebook Profile&apos;s &quot;Settings &amp; Privacy&quot; &gt; &quot;Settings&quot;.</li>
                    <li>Find &quot;Apps and Websites&quot; and you will see all of the apps and websites you&apos;ve linked to your Facebook.</li>
                    <li>Search for &quot;PawsConnect Kenya&quot; in the search bar.</li>
                    <li>Scroll and click &quot;Remove&quot;.</li>
                    <li>Alternatively, you can contact us at <strong>pawsconnect.ke@gmail.com</strong> with the subject &quot;Data Deletion Request&quot; and provide your account details. We will process your request within 30 days.</li>
                </ol>
            </section>

            <section className="mb-8">
                <h2 className="text-2xl font-semibold mb-4 text-emerald-700">3. Information We Collect</h2>
                <p className="mb-4">
                    When you use our OAuth login (Facebook/Google), we collect:
                </p>
                <ul className="list-disc ml-6 space-y-2">
                    <li>Your name</li>
                    <li>Your email address</li>
                    <li>Your profile picture</li>
                </ul>
            </section>

            <section className="mb-8">
                <h2 className="text-2xl font-semibold mb-4 text-emerald-700">4. Contact Us</h2>
                <p>
                    If you have questions about this policy, please contact us at <strong>pawsconnect.ke@gmail.com</strong>.
                </p>
            </section>

            <div className="mt-12 text-sm text-gray-500">
                Last updated: February 12, 2026
            </div>
        </div>
    );
}
