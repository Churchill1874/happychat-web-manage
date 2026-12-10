// 头像编号规则（与 H5 客户端、后端一致）
//   男生头像：1 ~ 50，新增后修改 MALE_AVATAR_MAX
//   女生头像：51 起，新增后修改 FEMALE_AVATAR_MAX
// 图片放在 src/assets/avatars/{编号}.jpg

export const MALE_AVATAR_MAX = 10;
export const FEMALE_AVATAR_START = 51;
export const FEMALE_AVATAR_MAX = 58;

const range = (start: number, end: number) =>
    Array.from({ length: Math.max(0, end - start + 1) }, (_, i) => start + i);

export const maleAvatarIds = range(1, MALE_AVATAR_MAX);
export const femaleAvatarIds = range(FEMALE_AVATAR_START, FEMALE_AVATAR_MAX);

const toOption = (i: number, size: number) => ({
    value: String(i),
    label: (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <img
                src={require(`@/assets/avatars/${i}.jpg`)}
                style={{ width: size, height: size, borderRadius: '20%' }}
            />
            头像{i}
        </div>
    ),
});

/** 头像下拉选项：按男生 / 女生分组 */
export const avatarOptions = (size = 30) => [
    { label: '男生头像', options: maleAvatarIds.map(i => toOption(i, size)) },
    { label: '女生头像', options: femaleAvatarIds.map(i => toOption(i, size)) },
];
