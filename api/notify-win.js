const NOTIFY_EMAIL = "dhilipanmurugesan705@gmail.com";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const { wonAt, moves } = req.body || {};
    const message = [
      "A visitor won against DHILIPAN M on the portfolio chess page!",
      "",
      `Time: ${wonAt || new Date().toISOString()}`,
      moves ? `Moves played: ${moves}` : "",
      "",
      "Prize: free website / project consultation (follow up with visitor).",
    ]
      .filter(Boolean)
      .join("\n");

    const resendKey = process.env.RESEND_API_KEY;
    if (resendKey) {
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: "Portfolio <onboarding@resend.dev>",
          to: [NOTIFY_EMAIL],
          subject: "Chess win on your portfolio",
          text: message,
        }),
      });
      if (!response.ok) {
        const err = await response.text();
        throw new Error(err || "Resend failed");
      }
      return res.status(200).json({ ok: true });
    }

    const response = await fetch(`https://formsubmit.co/ajax/${NOTIFY_EMAIL}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        _subject: "Portfolio Chess Win",
        name: "Portfolio Visitor",
        message,
      }),
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || "Email notify failed");
    }

    return res.status(200).json({ ok: true });
  } catch (error) {
    console.error("notify-win:", error);
    return res.status(500).json({
      error: "Could not send notification",
      details: error.message,
    });
  }
}
