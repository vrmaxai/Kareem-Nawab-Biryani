/* =====================================================================
   ROOT LAYOUT — Kareem Nawab Biryani (Maraimalai Nagar, Tamil Nadu)
   ===================================================================== */

export const metadata = {
  title: "Kareem Nawab Biryani | AI Review Generator",
  description:
    "Share your experience with Kareem Nawab Biryani at 7, Vallal MGR Salai, Maraimalai Nagar, Tamil Nadu — aromatic basmati biryani, communal & unlimited mandi platters, tandoori grilled chicken and Chinese dishes.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          padding: 0,
          backgroundColor: "#991b22",
        }}
      >
        {children}
      </body>
    </html>
  );
}
