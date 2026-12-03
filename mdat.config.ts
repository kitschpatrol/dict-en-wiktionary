import { mdatConfig } from '@kitschpatrol/mdat-config'
import { execFileSync } from 'node:child_process'
import { open, stat } from 'node:fs/promises'

async function getLastModified(filePath: string): Promise<Date> {
	const changes = execFileSync('git', ['diff', '--name-only', 'HEAD', '--', filePath], {
		encoding: 'utf8',
	})

	if (changes.length > 0) {
		const { mtime } = await stat(filePath)
		return mtime
	}

	const stdout = execFileSync('git', ['log', '-1', '--format=%cI', '--', filePath], {
		encoding: 'utf8',
	})

	return new Date(stdout.trim())
}

async function countLines(filePath: string): Promise<number> {
	const file = await open(filePath, 'r')
	let count = 0

	try {
		for await (const chunk of file.readableWebStream()) {
			const bytes = chunk as Uint8Array
			for (const byte of bytes) {
				if (byte === 0x0a) {
					count++
				}
			}
		}
	} finally {
		await file.close()
	}

	return count
}

export default mdatConfig({
	async 'update-date'() {
		const updateDate = await getLastModified('./src/en-wiktionary.txt')
		return updateDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
	},
	async 'word-count'() {
		const wordCount = await countLines('./src/en-wiktionary.txt')
		return wordCount.toLocaleString('en-US')
	},
})
