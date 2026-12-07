import { useParams, history } from '@umijs/max';
import { useEffect, useState, useRef } from 'react';
import { getSoutheastAsiaDetail, update, sendBotComments } from '@/services/southeast-asia';
import {
    ProDescriptions,
    ProForm,
    ProFormText,
    ProFormSelect,
    ProFormSwitch,
    ProFormTextArea,
    ProFormDatePicker,
    ProFormInstance
} from '@ant-design/pro-components';
import { Card, Typography, Button, Space, Image, Input , App} from 'antd';
import './index.less';
import { request } from '@/utils/request';
import { getImgUrl } from '@/utils/tools';
export interface SoutheastAsiaType {
    id: string; // Long → string（后端用了 ToStringSerializer）
    source: string;
    content: string;
    imagePath: string;
    viewCount: string;
    commentsCount: string;
    isTop: string;
    isHot: string;
    area: string;
    status: string;
    title: string;
    createTime: string;
    createName?: string;
    sourceUrl?: string;
    publishTime?: string;
}

const Detail = () => {
    const { message } = App.useApp();  // 👈 加这一行

    const { id } = useParams<{ id: string }>();
    const [data, setData] = useState<SoutheastAsiaType>();
    const [loading, setLoading] = useState(false);
    const [editMode, setEditMode] = useState(false);
    const formRef = useRef<ProFormInstance | null>(null);
    const images = data?.imagePath?.split('||').filter(Boolean) || [];
    const [imageList, setImageList] = useState<string[]>([]);


    const { TextArea } = Input;


    // 在组件内已有的 state 下面加
    const [botInputList, setBotInputList] = useState<string[]>(['', '', '', '', '']);
    const [botSubmitting, setBotSubmitting] = useState(false);

    const handleSendBotComments = async () => {
        if (!id) return;

        const filteredList = botInputList.filter((item) => item.trim() !== '');

        if (filteredList.length === 0) {
            message.warning('请至少填写一条评论');
            return;
        }

        setBotSubmitting(true);
        try {
            const resp = await sendBotComments({ id, contentList: filteredList });
            if (resp.code === 0) {
                message.success('发送成功');
                setBotInputList(['', '', '', '', '']);
            } else {
                message.error(resp.msg || '发送失败');
            }
        } catch {
            message.error('网络异常');
        } finally {
            setBotSubmitting(false);
        }
    };

    const detailReq = async () => {
        if (!id) return;

        setLoading(true);
        try {
            const res = await getSoutheastAsiaDetail({ id });
            setData(res.data);
        } finally {
            setLoading(false);
        }
    }



    useEffect(() => {
        if (!editMode || !data) return;

        formRef.current?.setFieldsValue({
            ...data,
            status: data.status?.toString(),
            isTop: data.isTop?.toString(),
            isHot: data.isHot?.toString()
        });

    }, [editMode, data]);

    useEffect(() => {
        detailReq();
    }, [id])

    useEffect(() => {
        if (data?.imagePath) {
            setImageList(data.imagePath.split('||').filter(Boolean));
        }
    }, [data]);

    const handleUpload = async () => {

        const input = document.createElement('input');
        input.type = 'file';
        input.accept = 'image/*';

        input.onchange = async () => {
            const file = input.files?.[0];
            if (!file) return;

            const formData = new FormData();
            formData.append("file", file);

            const resp = await request<string>('/api/manage/tools/upload', {
                method: 'POST',
                data: formData,
            });

            setImageList(prev => [...prev, resp.data]);
        };

        input.click();
    };

    return (
        <>
            <Card
                title="东南亚新闻详情"
                extra={
                    <Space>
                        <Button
                            onClick={() => history.push('/news/southeast-asia/list')}
                        >
                            返回
                        </Button>

                        {editMode ? (
                            <Button onClick={() => setEditMode(false)}>
                                取消
                            </Button>
                        ) : (
                            <Button
                                type="primary"
                                onClick={() => setEditMode(true)}
                            >
                                修改
                            </Button>
                        )}
                    </Space>
                }

            >


                {!editMode && (
                    <>

                        <Card >
                            <ProDescriptions<SoutheastAsiaType>
                                loading={loading}
                                dataSource={data}
                                column={8}
                            >
                                <ProDescriptions.Item label="ID" dataIndex="id" />
                                <ProDescriptions.Item label="标题" dataIndex="title" style={{ fontWeight: "bold" }} />
                            </ProDescriptions>
                        </Card>

                        <Card style={{ marginTop: 10 }}>
                            <ProDescriptions<SoutheastAsiaType>
                                loading={loading}
                                dataSource={data}
                                column={5}
                            >
                                <ProDescriptions.Item label="来源" dataIndex="source" />
                                <ProDescriptions.Item label="区域" dataIndex="area" />
                                <ProDescriptions.Item label="评论数量" dataIndex="commentsCount" />
                                <ProDescriptions.Item label="浏览次数" dataIndex="viewCount" />
                                <ProDescriptions.Item
                                    label="状态"
                                    dataIndex="status"
                                    valueEnum={{
                                        false: { text: '不显示', status: 'Error' },
                                        true: { text: '显示', status: 'Success' },
                                    }}
                                />
                                <ProDescriptions.Item
                                    label="置顶"
                                    dataIndex="isTop"
                                    valueEnum={{
                                        false: { text: '否', status: 'Error' },
                                        true: { text: '是', status: 'Success' },
                                    }}
                                />
                                <ProDescriptions.Item
                                    label="热门"
                                    dataIndex="isHot"
                                    valueEnum={{
                                        false: { text: '否', status: 'Error' },
                                        true: { text: '是', status: 'Success' },
                                    }}
                                />
                                <ProDescriptions.Item label="创建人" dataIndex="createName" />
                                <ProDescriptions.Item label="创建时间" dataIndex="createTime" />
                                <ProDescriptions.Item label="原文发布时间" dataIndex="publishTime" />
                                <ProDescriptions.Item
                                    label="原文链接"
                                    dataIndex="sourceUrl"
                                    render={(_, record) =>
                                        record?.sourceUrl ? (
                                            <a href={record.sourceUrl} target="_blank" rel="noopener noreferrer">打开</a>
                                        ) : '-'
                                    }
                                />
                            </ProDescriptions>
                        </Card>



                        <Card style={{ marginTop: 10 }}>
                            <div className="detail-container">

                                <div className="detail-left">
                                    {images.length > 0 ? (
                                        images.map((img, index) => (
                                            <div key={index} className="detail-img">
                                                <Image
                                                    src={getImgUrl(img)}
                                                    referrerPolicy="no-referrer"
                                                    alt='' />
                                            </div>))
                                    ) : (
                                        '无图片'
                                    )}
                                </div>

                                <div className="detail-right">
                                    <Typography.Paragraph
                                        style={{ whiteSpace: 'pre-wrap', marginBottom: 0, padding: 0 }}
                                    >
                                        {data?.content || '-'}
                                    </Typography.Paragraph>
                                </div>

                            </div>
                        </Card>
                        <Card style={{ marginTop: 10 }} title="随机机器人评论">
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                                <div style={{ display: 'flex', flexDirection: 'row', gap: 8 }}>
                                    {botInputList.map((val, idx) => (
                                        <TextArea
                                            key={idx}
                                            value={val}
                                            onChange={(e) => {
                                                const next = [...botInputList];
                                                next[idx] = e.target.value;
                                                setBotInputList(next);
                                            }}
                                            placeholder={`评论 ${idx + 1}`}
                                            autoSize={{ minRows: 9, maxRows: 9 }}
                                            style={{ width: 240, resize: 'none', flexShrink: 0 }}
                                        />
                                    ))}
                                </div>
                                <div style={{ textAlign: 'right' }}>
                                    <Button
                                        type="primary"
                                        loading={botSubmitting}
                                        onClick={handleSendBotComments}
                                    >
                                        发送
                                    </Button>
                                </div>
                            </div>
                        </Card>


                    </>

                )}


                {editMode && (
                    <ProForm<SoutheastAsiaType>
                        formRef={formRef}
                        submitter={{
                            searchConfig: {
                                submitText: '保存',
                            },
                        }}
                        onFinish={async (values) => {
                            if (!id) {
                                message.error('参数错误,缺少东南亚ID');
                                return;
                            }

                            const imagePath = imageList.join('||');

                            const submitData = {
                                ...values,
                                id,
                                imagePath,
                            };

                            console.log(submitData);

                            await update(submitData);

                            message.success('保存成功');

                            await detailReq();

                            setEditMode(false);
                        }}
                    >
                        {/* 标题 */}
                        <Card >
                            <ProForm.Group colProps={{ span: 24 }}>
                                <ProFormText
                                    name="title"
                                    label="标题"
                                    width="lg"
                                    rules={[
                                        { required: true, message: '请输入标题' },
                                        { min: 1, max: 50, message: "标题长度1-50位" },
                                    ]}
                                />
                            </ProForm.Group>
                        </Card>


                        {/* 基本信息 */}
                        <Card style={{ marginTop: 10 }}>

                            <ProForm.Group colProps={{ span: 4 }}>

                                <ProFormText
                                    name="source"
                                    label="来源"
                                    width="md"
                                />

                                <ProFormText
                                    name="area"
                                    label="区域"
                                    width="md"
                                />

                                <ProFormText
                                    name="viewCount"
                                    label="浏览次数"
                                    width="md"
                                />

                                <ProFormSelect
                                    name="status"
                                    label="状态"
                                    width="md"
                                    valueEnum={{
                                        false: '不显示',
                                        true: '显示'
                                    }}
                                />

                                <ProFormSelect
                                    name="isTop"
                                    label="置顶"
                                    width="md"
                                    valueEnum={{
                                        false: '否',
                                        true: '是'
                                    }}
                                />

                                <ProFormSelect
                                    name="isHot"
                                    label="热门"
                                    width="md"
                                    valueEnum={{
                                        false: '否',
                                        true: '是'
                                    }}
                                />

                            </ProForm.Group>

                        </Card>

                        {/* 图片 + 内容 */}
                        <Card style={{ marginTop: 10 }}>
                            <div className="detail-container">

                                {/* 左侧图片上传 */}
                                <div className="detail-left">

                                    {imageList.map((img, index) => (
                                        <div key={index} className="detail-img">

                                            <Image src={getImgUrl(img)} referrerPolicy="no-referrer" style={{ padding: 10 }} />

                                            <div
                                                className="img-delete"
                                                onClick={() => {
                                                    setImageList(prev => prev.filter((_, i) => i !== index));
                                                }}
                                            >
                                                ×
                                            </div>

                                        </div>
                                    ))}

                                    {/* 上传按钮 */}
                                    <div className="upload-btn" onClick={handleUpload}>
                                        +
                                    </div>

                                </div>

                                {/* 右侧内容 */}
                                <div className="detail-right">
                                    <ProFormTextArea
                                        name="content"
                                        fieldProps={{
                                            autoSize: { minRows: 10 },
                                        }}
                                    />
                                </div>

                            </div>
                        </Card>
                    </ProForm>
                )}
            </Card>

        </>

    );
};

export default Detail;
