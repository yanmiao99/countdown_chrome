import "./index.less"

import React, { useEffect, useState } from "react"

const OneWord = () => {
  const [oneWord, setOneWord] = useState("")

  useEffect(() => {
    getOneWord()
  }, [])

  // 获取每日一言
  const getOneWord = async () => {
    const res = await fetch("https://api.codelife.cc/yiyan/info?lang=cn")
    const data = await res.json()
    if (data.code === 200) {
      setOneWord(data.data.content + " —— " + data.data.author)
    }
  }

  return (
    <div className="one_word">
      {oneWord ? oneWord : "上班使我疲惫,摸鱼使我快乐"}
    </div>
  )
}

export default OneWord
