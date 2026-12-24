/* Two short forms (investors, science reviewers). Without this file the page shows the email address instead.
   The message goes to game9k.com, which mails it to the Game9K team; nothing is kept in the browser. */
for (const form of document.querySelectorAll('form.contact')) {
    const mail = form.previousElementSibling;
    const status = form.querySelector('[role=status]');
    const button = form.querySelector('button');
    const label = button.textContent;
    const say = (text, bad) => {
        status.textContent = text;
        status.classList.toggle('bad', Boolean(bad));
    };
    form.hidden = false;
    mail.hidden = true;
    form.addEventListener('submit', async (event) => {
        event.preventDefault();
        if (button.disabled) return;
        button.disabled = true;
        button.textContent = form.dataset.sending;
        say('');
        let code = 0;
        try {
            const res = await fetch('https://game9k.com/api/contact/holdings', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...Object.fromEntries(new FormData(form)), topic: form.dataset.topic, lang: document.documentElement.lang }),
                credentials: 'omit',
                signal: AbortSignal.timeout(25000),
            });
            code = res.status;
        } catch { /* offline, blocked or too slow: the email address is shown below */ }
        button.disabled = false;
        button.textContent = label;
        if (code === 201) {
            form.reset();
            say(form.dataset.done);
        } else if (code === 400) say(form.dataset.check, true);
        else {
            say(form.dataset.fail, true);
            mail.hidden = false;
        }
    });
}
