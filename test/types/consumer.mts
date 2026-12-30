// 通过 package.json 的 exports 消费 dist 声明，不直接导入 src。
import sparkUtils, { isNull, isUndefined, setup } from 'spark-utils'
import { parseUrl } from 'spark-utils/browser'
import { CryptoError } from 'spark-utils/crypto'
import { pinyin } from 'spark-utils/pinyin'

declare const value: unknown
export const missing: null | undefined = isNull(value) || isUndefined(value) ? value : null
export const enabled: boolean = setup({ showLog: true }).showLog
export const initials: string = pinyin.getFullChars('你好')

// 即使跳过声明文件检查，丢失的类型也不能静默退化为 any。
// @ts-expect-error setup 是函数，不是 symbol
export const invalidSetup: symbol = setup
// @ts-expect-error 默认导出也要保留具体方法的类型
sparkUtils.setup({ showLog: 'yes' })
// @ts-expect-error URL 必须是字符串
parseUrl(42)
// @ts-expect-error 错误码受 CryptoErrorCode 限制
new CryptoError('NOT_A_CODE', 'message')
// @ts-expect-error 拼音转换只接受字符串
pinyin.getFullChars(42)
