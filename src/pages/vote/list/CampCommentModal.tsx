// 目标路径: src/pages/vote/list/CampCommentModal.tsx
// 阵营评论：红营/蓝营 tab 列出机器人账号，可指定账号发评论，不选则在当前 tab 阵营随机
// 提交后先进延时队列（数据库表），随机 10-1800 分钟后由后端定时任务发送
import { Avatar, Button, Empty, Input, List, message, Modal, Popconfirm, Spin, Table, Tabs, Tag } from 'antd';
import { useCallback, useEffect, useState } from 'react';
import {
  CampBot,
  CampCommentTask,
  cancelCampCommentTask,
  getCampBots,
  getCampCommentTasks,
  sendCampBotComment,
  VoteType,
} from '@/services/vote';

// avatarPath 是头像编号，图片在 src/assets/avatars/{编号}.jpg；编号缺失或图片不存在时显示昵称首字
const avatarSrc = (avatarPath?: string) => {
  if (!avatarPath) return undefined;
  try {
    return require(`@/assets/avatars/${avatarPath}.jpg`);
  } catch {
    return undefined;
  }
};

const STATUS_TAG: Record<number, { text: string; color: string }> = {
  0: { text: '待发送', color: 'processing' },
  1: { text: '已发送', color: 'success' },
  2: { text: '失败', color: 'error' },
  3: { text: '已取消', color: 'default' },
};

type CampKey = 'red' | 'blue';

const CAMP_CODE: Record<CampKey, 1 | 2> = { red: 1, blue: 2 };
const CAMP_LABEL: Record<CampKey, string> = { red: '红营', blue: '蓝营' };

interface Props {
  vote: VoteType | null;
  onClose: () => void;
  onSent?: () => void;
}

const CampCommentModal: React.FC<Props> = ({ vote, onClose, onSent }) => {
  const [loading, setLoading] = useState(false);
  const [bots, setBots] = useState<{ red: CampBot[]; blue: CampBot[] }>({ red: [], blue: [] });
  const [tab, setTab] = useState<CampKey>('red');
  const [selected, setSelected] = useState<CampBot | null>(null);
  const [keyword, setKeyword] = useState('');
  const [content, setContent] = useState('');
  const [sending, setSending] = useState(false);
  const [tasks, setTasks] = useState<CampCommentTask[]>([]);
  const [tasksLoading, setTasksLoading] = useState(false);

  const loadTasks = useCallback(async (voteId: string) => {
    setTasksLoading(true);
    try {
      const res = await getCampCommentTasks({ id: voteId });
      setTasks(res.data || []);
    } finally {
      setTasksLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!vote) return;
    setSelected(null);
    setContent('');
    setKeyword('');
    setTasks([]);
    setLoading(true);
    getCampBots()
      .then((res) => setBots(res.data || { red: [], blue: [] }))
      .finally(() => setLoading(false));
    loadTasks(vote.id);
  }, [vote?.id]);

  const switchTab = (key: string) => {
    setTab(key as CampKey);
    setSelected(null); // 换阵营清掉已选账号
  };

  const send = async () => {
    const text = content.trim();
    if (!text) {
      message.warning('请输入评论内容');
      return;
    }
    if (text.length > 200) {
      message.warning('评论不能超过200字');
      return;
    }
    setSending(true);
    try {
      const res = await sendCampBotComment({
        id: vote!.id,
        camp: CAMP_CODE[tab],
        playerId: selected?.id,
        content: text,
      });
      message.success(`已加入队列：「${res.data?.playerName}」将于 ${res.data?.executeTime} 发送`);
      setContent(''); // 保留弹窗和已选账号，方便连续加
      loadTasks(vote!.id);
      onSent?.();
    } finally {
      setSending(false);
    }
  };

  const renderList = (key: CampKey) => {
    const list = bots[key].filter((b) => !keyword || b.name?.includes(keyword));
    if (!loading && list.length === 0) return <Empty description="没有账号" />;
    return (
      <List
        size="small"
        style={{ maxHeight: 300, overflow: 'auto' }}
        dataSource={list}
        renderItem={(b) => {
          const active = selected?.id === b.id;
          return (
            <List.Item
              onClick={() => setSelected(active ? null : b)}
              style={{
                cursor: 'pointer',
                padding: '6px 8px',
                background: active ? (key === 'red' ? '#fff1f0' : '#e6f4ff') : undefined,
              }}
            >
              <List.Item.Meta
                avatar={
                  <Avatar size={30} shape="square" style={{ borderRadius: '20%' }} src={avatarSrc(b.avatarPath)}>
                    {b.name?.[0]}
                  </Avatar>
                }
                title={b.name}
                description={[b.gender, b.city].filter(Boolean).join(' · ') || undefined}
              />
              {active && <Tag color={key === 'red' ? 'red' : 'blue'}>已选</Tag>}
            </List.Item>
          );
        }}
      />
    );
  };

  return (
    <Modal
      open={!!vote}
      title={`阵营评论 - ${vote?.title || ''}`}
      onCancel={onClose}
      width={760}
      footer={[
        <Button key="close" onClick={onClose}>
          关闭
        </Button>,
        <Button key="send" type="primary" loading={sending} onClick={send}>
          加入发送队列
        </Button>,
      ]}
    >
      <Spin spinning={loading}>
        <Tabs
          activeKey={tab}
          onChange={switchTab}
          items={(['red', 'blue'] as CampKey[]).map((key) => ({
            key,
            label: `${CAMP_LABEL[key]}（${bots[key].length}）`,
            children: (
              <>
                <Input.Search
                  allowClear
                  placeholder="搜索昵称"
                  size="small"
                  style={{ marginBottom: 8 }}
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                />
                {renderList(key)}
              </>
            ),
          }))}
        />
      </Spin>
      <div style={{ margin: '12px 0 6px', color: '#666' }}>
        发送人：
        {selected ? (
          <Tag closable color={tab === 'red' ? 'red' : 'blue'} onClose={() => setSelected(null)}>
            {selected.name}
          </Tag>
        ) : (
          <span>{CAMP_LABEL[tab]}随机账号（点上面列表可指定）</span>
        )}
      </div>
      <Input.TextArea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        autoSize={{ minRows: 3, maxRows: 8 }}
        maxLength={200}
        showCount
        placeholder="输入一条评论，加入队列后随机 10-1800 分钟内发送"
      />

      <div style={{ margin: '16px 0 6px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <b>发送队列</b>
        <Button size="small" onClick={() => vote && loadTasks(vote.id)}>
          刷新
        </Button>
      </div>
      <Table<CampCommentTask>
        rowKey="id"
        size="small"
        loading={tasksLoading}
        dataSource={tasks}
        pagination={{ pageSize: 5, size: 'small' }}
        columns={[
          {
            title: '账号',
            dataIndex: 'playerName',
            width: 110,
            render: (v, r) => <Tag color={r.campType === 1 ? 'red' : 'blue'}>{v}</Tag>,
          },
          { title: '内容', dataIndex: 'content', ellipsis: true },
          { title: '计划时间', dataIndex: 'executeTime', width: 150 },
          {
            title: '状态',
            dataIndex: 'status',
            width: 80,
            render: (v: number, r) => {
              const s = STATUS_TAG[v] || { text: String(v), color: 'default' };
              return (
                <Tag color={s.color} title={r.failReason || r.sendTime}>
                  {s.text}
                </Tag>
              );
            },
          },
          {
            title: '操作',
            width: 60,
            render: (_, r) =>
              r.status === 0 ? (
                <Popconfirm
                  title="取消这条评论？"
                  onConfirm={async () => {
                    await cancelCampCommentTask({ id: r.id });
                    message.success('已取消');
                    loadTasks(vote!.id);
                  }}
                >
                  <a style={{ color: '#ff4d4f' }}>取消</a>
                </Popconfirm>
              ) : null,
          },
        ]}
      />
    </Modal>
  );
};

export default CampCommentModal;
