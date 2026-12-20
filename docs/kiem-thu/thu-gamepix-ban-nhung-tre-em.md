# Thư nháp gửi GamePix: xin bản nhúng không theo dõi cho người chơi nhỏ tuổi

**Trạng thái:** bản nháp, **chưa gửi**. Chủ dự án đọc, sửa, điền tên người gửi và địa chỉ GamePix (trang đối tác hoặc email quản lý tài khoản `sid`) rồi tự gửi. Lý do và bằng chứng ở [`2026-12-ky-thuat.md`](2026-12-ky-thuat.md), mục 5b (EMB-1).

Từ 20/12/2026, Game9K không mở game GamePix cho người chơi đã biết là dưới 18 tuổi, theo `src/lib/catalog/minor-blocked.ts`. Nếu GamePix có bản nhúng không theo dõi thì có thể mở lại cho nhóm này, sau khi kiểm lại theo các bước ở mục 5b.

---

**Subject:** Tracking-free embed for young players on Game9K (sid NNO65)

Hello GamePix partner team,

We run Game9K (https://game9k.com), a free HTML5 game portal for players in Vietnam, including families and children. We embed about 1,100 GamePix titles with the partner id `sid=NNO65`, and your catalogue is an important part of what our players enjoy.

While reviewing our privacy practices under Vietnam's Personal Data Protection Law (Law No. 91/2025/QH15, in force since 1 January 2026, with Decree 356/2025/ND-CP), we noticed that the embed page `play.gamepix.com/<game>/embed?sid=…`:

- loads Google Tag Manager (`GTM-K7CPNRZ`) as soon as the page opens, before any consent is given; and
- loads the iubenda consent tool with `countryDetection: true`, so players in Vietnam may never see a consent banner.

Our own rule is that nothing tracks a player before they agree, and nothing tracks a child at all. For now we have therefore stopped opening GamePix games for players we know to be under 18. We would much rather keep offering them your games.

Could you help with any of the following?

1. **An embed mode without analytics or advertising tags** that we can select for young players, for example a URL parameter such as `&kids=1` or a separate partner id. Ideally it would load no Google Tag Manager, Google Analytics or ad scripts and set no tracking cookies or local-storage identifiers.
2. If that is not possible, **a way to require consent before any tag loads** for every visitor coming from our domain, whatever their country.
3. **Written details of what the embed collects today**: which tags GTM loads for embeds, which cookies or identifiers are set, retention periods, and whether any data is used for advertising or shared with third parties. We need this for our records under the law above.
4. Whether **the "OK, PLAY NOW!" screen** shown before some games is an advertisement, a consent step, or a loading screen.

For your information, our game frame now sends no referrer (`referrerpolicy="no-referrer"`) and grants no motion-sensor permissions. Please let us know if your embed depends on the referrer to verify the partner domain, so we can agree on an alternative.

Thank you for your help. We are happy to test a new embed mode on our side before it goes live.

Kind regards,

[Name]
[Role], Game9K
https://game9k.com
