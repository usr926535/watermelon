
cc.Class({
    extends: cc.Component,

    properties: {
       block_show:{
          type:cc.Node,
          default:null
       },
       block_arr:{
          type:[cc.Prefab],
          default:[]
       }
    },

    onLoad(){
      console.log('onLoad');
      this.setTouch()
      this.block_show.active=false;
      cc.director.getPhysicsManager().enabled = true;
    },

    //屏幕
    setTouch:function(){
       this.node.on('touchstart', function (event) {
          this.block_random=Math.floor(Math.random()*7)//0-6
          //this.block_show.active=true;

          var children=this.block_show.children
          for(let i=0;i<children.length;i++)
          {
            if (children[i].name==this.block_random){
              children[i].active=true;
            }else{
              children[i].active=false;
            }
          }

          var pos_touch=event.getLocation()
          pos_touch=this.node.convertToNodeSpaceAR(pos_touch);
          this.block_show.setPosition(pos_touch)
        }, this);
        this.node.on('touchmove', function (event) {
           var pos_touch=event.getLocation()
          pos_touch=this.node.convertToNodeSpaceAR(pos_touch);
          this.block_show.setPosition(pos_touch)
        }, this);
        this.node.on('touchend', function (event) {
          this.block_show.active=false;
          var pos_touch=event.getLocation()
          pos_touch=this.node.convertToNodeSpaceAR(pos_touch);
          this.createBlock(pos_touch)
        }, this);
        this.node.on('touchcancel', function (event) {
          console.log('touchcancel');
        }, this);
        
    },

    // 创建点 
    createBlock:function(pos_touch){
         var node_block = cc.instantiate(this.block_arr[this.block_random])
         node_block.parent=this.node
         node_block.setPosition(pos_touch)
         var js_block=node_block.getComponent('block')
         js_block.init(this.block_random)
    },

     update (dt){
      //console.log('update'+dt);
    },
});
