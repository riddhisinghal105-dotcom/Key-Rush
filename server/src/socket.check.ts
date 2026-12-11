import { io } from 'socket.io-client'

const URL = 'http://localhost:4000'
const a = io(URL)
const b = io(URL)

a.on('room:update', (r: any) =>
  console.log('A sees players:', r.players.map((p: any) => p.name), '| host is Alice:', r.players[0].name === 'Alice')
)

a.emit('room:create', 'Alice', (res: any) => {
  console.log('created room:', res.code)

  b.emit('room:join', { code: res.code, name: 'Bob' }, (r2: any) => {
    console.log('Bob joins:', r2)

    b.emit('room:join', { code: 'ZZZZ', name: 'Bob' }, (r3: any) => {
      console.log('bad code:', r3)
      b.disconnect() // Alice should see Bob leave
      setTimeout(() => {
        a.disconnect()
        process.exit(0)
      }, 500)
    })
  })
})