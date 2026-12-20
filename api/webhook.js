module.exports = async (req, res) => {
  if (req.method !== "POST") {
    return res.status(200).send("AI Telegram Bot is running!");
  }

  try {
    const message = req.body?.message;
    const chatId = message?.chat?.id;
    const text = message?.text;

    if (!chatId || !text) {
      return res.status(200).send("ok");
    }

    let reply = "Namaste! Main aapka AI Assistant hoon. Mujhse koi bhi sawaal puchiye!";

    if (text !== "/start") {
      const aiRes = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: "openrouter/free",
          messages: [
            { role: "system", content: "You are a helpful AI assistant. Reply concisely in Hinglish or the user's language." },
            { role: "user", content: text }
          ]
        })
      });

      const aiData = await aiRes.json();
      reply = aiData?.choices?.[0]?.message?.content || "Maaf kijiye, abhi jawab nahi mil paya. Dobara try karein.";
    }

    await fetch(`https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text: reply.slice(0, 4000)
      })
    });

    return res.status(200).send("ok");
  } catch (err) {
    console.error(err);
    return res.status(200).send("ok");
  }
};
